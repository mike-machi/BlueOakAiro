import { randomUUID } from 'node:crypto';
import { createSectionRoutes, sectionFlags } from './section-api.mjs';
import { ContentError, collections, emptySnapshot, publicSnapshot, object, identifier } from './content-model.mjs';
import { createMysqlRepository } from './mysql/repository.mjs';
import { normalizePhoto, sendPhoto, photoUrl, PHOTO_JSON_BYTES, PHOTO_ID_PATTERN } from './photos.mjs';
export const MAX_METADATA_BYTES=1024*1024;
const writeMethods=new Set(['POST','PUT','PATCH','DELETE']);
const send=(res,status,payload,headers={})=>{
  res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff',...headers});
  res.end(JSON.stringify(payload));
};
async function readJson(req, maxBytes = MAX_METADATA_BYTES) {
  if (!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type'] || '')) throw new ContentError(415,'JSON_REQUIRED','Send application/json metadata.');
  if (req.headers['content-encoding'] && req.headers['content-encoding'] !== 'identity') throw new ContentError(415,'ENCODING_UNSUPPORTED','Compressed metadata requests are not supported.');
  const length=req.headers['content-length'];
  if (length && (!/^\d+$/.test(length) || Number(length)>maxBytes)) { req.resume(); throw new ContentError(413,'METADATA_TOO_LARGE',maxBytes === MAX_METADATA_BYTES ? 'Metadata requests are limited to 1 MiB. File bytes are not accepted.' : 'Photo upload JSON must be smaller than 3 MiB.'); }
  return new Promise((resolve,reject)=>{
    const chunks=[]; let size=0, settled=false;
    const settle=(fn,value)=>{if(!settled){settled=true;clearTimeout(timer);fn(value);}};
    const timer=setTimeout(()=>settle(reject,new ContentError(408,'REQUEST_TIMEOUT','Metadata request timed out.')),15000);
    timer.unref?.();
    req.on('data',chunk=>{ if(settled)return; size+=chunk.length; if(size>maxBytes) {chunks.length=0;settle(reject,new ContentError(413,'METADATA_TOO_LARGE',maxBytes === MAX_METADATA_BYTES ? 'Metadata requests are limited to 1 MiB.' : 'Photo upload JSON must be smaller than 3 MiB.'));} else chunks.push(chunk); });
    req.on('end',()=>{ if(settled)return; try{settle(resolve,JSON.parse(Buffer.concat(chunks).toString('utf8')));}catch{settle(reject,new ContentError(400,'INVALID_JSON','Request body must be valid JSON.'));} });
    req.on('aborted',()=>settle(reject,new ContentError(400,'REQUEST_ABORTED','Request was interrupted.')));
    req.on('error',()=>settle(reject,new ContentError(400,'REQUEST_INTERRUPTED','Request was interrupted.')));
  });
}
function expected(body) {
  if (!Number.isSafeInteger(body.expected_revision) || body.expected_revision<0) throw new ContentError(400,'REVISION_REQUIRED','Send the expected workspace revision returned by the database.');
  return body.expected_revision;
}
function checkOrigin(req,env) {
  let origin;
  try{const u=new URL(env.APP_ORIGIN);if((u.protocol!=='https:'&&!(u.protocol==='http:'&&['localhost','127.0.0.1','[::1]'].includes(u.hostname)))||u.username||u.password||u.pathname!=='/'||u.search||u.hash)throw Error();origin=u.origin;}catch{throw new ContentError(503,'ORIGIN_NOT_CONFIGURED','Set APP_ORIGIN to the exact trusted site origin before enabling writes.');}
  if(req.headers.origin!==origin || req.headers['sec-fetch-site']==='cross-site')throw new ContentError(403,'ORIGIN_FORBIDDEN','This write did not originate from the approved site.');
}
/** Real identity/session validation must be implemented by the future auth adapter.
 * No headers, environment booleans, fake user IDs, or query strings can unlock this default.
 */
export function createContentApi({env=process.env,repository,authorize,logger=console}={}) {
  const source=env.CONTENT_SOURCE || 'bundled';
  if(!['bundled','mysql'].includes(source))throw new Error('CONTENT_SOURCE must be bundled or mysql.');
  const councilsEnabled=env.COUNCIL_MEMBERSHIP_ENABLED==='true';
  const photosEnabled=env.PHOTO_UPLOADS_ENABLED==='true';
  // Independent public council gate; private enablement alone never exposes a roster.
  const publicCouncilsEnabled=councilsEnabled&&env.PUBLIC_COUNCILS_ENABLED==='true';
  let repo=repository;
  const getRepo=()=>repo ||= createMysqlRepository(env);
  const sections=createSectionRoutes({env,getRepo,send,readJson,expected});
  const requests=new Map();
  function rateLimit(req,privateWrite) {
    const now=Date.now(),key=`${req.socket?.remoteAddress || 'unknown'}:${privateWrite?'write':'read'}`;
    let value=requests.get(key);
    if(!value || value.until<now){value={count:0,until:now+60000};requests.set(key,value);}
    if(requests.size>4096)requests.delete(requests.keys().next().value);
    if(++value.count>(privateWrite?30:300))throw new ContentError(429,'RATE_LIMITED','Too many requests. Try again in a minute.');
  }
  return async function handle(req,res,pathname) {
    if(pathname!=='/api' && !pathname.startsWith('/api/'))return false;
    try {
      rateLimit(req,writeMethods.has(req.method));
      if(pathname==='/api/content-status'){
        if(req.method!=='GET')return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use GET.'}},{Allow:'GET'}),true;
        const e=env;const database_configured=!!(e.DB_HOST&&e.DB_PORT&&e.DB_NAME&&e.DB_USER&&e.DB_PASSWORD);send(res,200,{source,authentication_configured:typeof authorize==='function',uploads_enabled:false,...sectionFlags(env,authorize),database_configured,photo_uploads_enabled:typeof authorize==='function'&&photosEnabled,council_membership_enabled:typeof authorize==='function'&&councilsEnabled,public_councils_enabled:publicCouncilsEnabled});return true;
      }
      if(await sections.publicRoute(req,res,pathname))return true;
      const publicPhoto = new RegExp(`^/api/public/photos/(${PHOTO_ID_PATTERN})$`).exec(pathname);
      if(publicPhoto){
        if(!['GET','HEAD'].includes(req.method)) return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use GET or HEAD.'}},{Allow:'GET, HEAD'}),true;
        if(!photosEnabled) throw new ContentError(404,'PHOTO_NOT_FOUND','Photo not found.');
        let councilUse=false,staffUse=false;
        if(publicCouncilsEnabled){
          try{
            const council=await getRepo().readCouncilPublication();
            councilUse=council.appointments.some(a=>a.show_photo&&council.people.some(p=>p.id===a.person_id&&p.image===photoUrl(publicPhoto[1])));
          }catch(error){if(!(error instanceof ContentError&&error.code==='COUNCIL_NOT_PUBLISHED'))throw error;}
        }
        if(!councilUse)staffUse=await sections.staffPhotoUsed(publicPhoto[1]);
        if(!councilUse&&!staffUse&&source==='mysql'){
          const published=publicSnapshot(await getRepo().readPublic());
          staffUse=!sectionFlags(env,authorize).public_staff_enabled&&published.staff.some(r=>r.image===photoUrl(publicPhoto[1]));
          // Preserve the previously supported full-MySQL path; bundled school content never uses it.
          if(!staffUse&&councilsEnabled&&!publicCouncilsEnabled){const council=await getRepo().readCouncilPublic();councilUse=council.appointments.some(a=>a.show_photo&&council.people.some(p=>p.id===a.person_id&&p.image===photoUrl(publicPhoto[1])));}
        }
        if(!staffUse&&!councilUse) throw new ContentError(404,'PHOTO_NOT_FOUND','Photo not found.');
        sendPhoto(res,await getRepo().getPhoto(publicPhoto[1]),req.method);return true;
      }
      if(pathname==='/api/public/governance'){
        if(req.method!=='GET')return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use GET.'}},{Allow:'GET'}),true;
        if(!publicCouncilsEnabled)throw new ContentError(503,'PUBLIC_COUNCILS_DISABLED','Public council delivery is not enabled.');
        send(res,200,{data:await getRepo().readCouncilPublication()});return true;
      }
      if(pathname==='/api/public/snapshot'){
        if(req.method!=='GET')return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use GET.'}},{Allow:'GET'}),true;
        if(source!=='mysql')throw new ContentError(503,'CONTENT_SOURCE_BUNDLED','This deployment serves bundled public content.');
        const raw=await getRepo().readPublic();
        let data;
        try{data=publicSnapshot(raw);}catch{throw new ContentError(503,'PUBLIC_CONTENT_INVALID','Published content failed validation. Contact the site administrator.');}
        if(councilsEnabled)data.governance=await getRepo().readCouncilPublic();
        send(res,200,{data});return true;
      }
      if(pathname.startsWith('/api/admin/')){
        if(typeof authorize!=='function')throw new ContentError(503,'AUTH_NOT_CONFIGURED','Administrator authentication is not configured. Private database access is locked.');
        const actor=await authorize(req);
        if(!actor?.id)throw new ContentError(401,'UNAUTHENTICATED','Administrator sign-in is required.');
        if(typeof actor.id!=='string'||actor.id.length>160||!Array.isArray(actor.permissions))throw new ContentError(403,'FORBIDDEN','Administrator permission is required.');
        if(!actor.permissions.includes('content:read'))throw new ContentError(403,'FORBIDDEN','Private content read permission is required.');
        const permission=['GET','HEAD'].includes(req.method)?'content:read':pathname.endsWith('/publish')?'content:publish':'content:write';
        if(!actor.permissions.includes(permission))throw new ContentError(403,'FORBIDDEN','You do not have permission for this operation.');
        if(writeMethods.has(req.method))checkOrigin(req,env);
        if(await sections.privateRoute(req,res,pathname,actor))return true;
        if((pathname==='/api/admin/photos'||pathname.startsWith('/api/admin/photos/'))&&!photosEnabled)
          throw new ContentError(503,'PHOTO_UPLOADS_DISABLED','Photo storage remains disabled until migrations, capacity and backup checks are approved.');
        const privatePhoto = new RegExp(`^/api/admin/photos/(${PHOTO_ID_PATTERN})$`).exec(pathname);
        if(privatePhoto && ['GET','HEAD'].includes(req.method)) { sendPhoto(res,await getRepo().getPhoto(privatePhoto[1]),req.method);return true; }
        if(pathname==='/api/admin/photos' && req.method==='POST'){
          if(env.PHOTO_UPLOADS_ENABLED!=='true') throw new ContentError(503,'PHOTO_UPLOADS_DISABLED','Photo uploads remain disabled until storage and backup checks are complete.');
          const body=await readJson(req,PHOTO_JSON_BYTES);object(body,['data_url']);
          const photo=await normalizePhoto(body.data_url);
          send(res,201,{data:await getRepo().savePhoto(photo,{actorId:actor.id})});return true;
        }
        if(pathname==='/api/admin/photos' || privatePhoto) return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Photos are immutable. Upload a new photo or change the draft reference; permanent deletion is disabled.'}}),true;
        if(/\/(?:uploads|upload-intents)(?:\/|$)/.test(pathname))throw new ContentError(503,'STORAGE_NOT_CONFIGURED','Document uploads are not configured. No file bytes are accepted.');
        if((pathname==='/api/admin/governance'||pathname.startsWith('/api/admin/governance/'))&&!councilsEnabled)
          throw new ContentError(503,'COUNCIL_MEMBERSHIP_DISABLED','Council membership remains disabled until its schema and activation checks are approved.');
        if(pathname==='/api/admin/governance/live' && req.method==='GET'){send(res,200,{data:await getRepo().readCouncilLive()});return true;}
        if(pathname==='/api/admin/governance/role/update-live' && req.method==='POST'){
          if(!publicCouncilsEnabled)throw new ContentError(503,'PUBLIC_COUNCILS_DISABLED','Public council delivery must already be enabled before using live editing.');
          if(!actor.permissions.includes('content:publish'))throw new ContentError(403,'FORBIDDEN','Publishing permission is required to update the public roster.');
          const body=await readJson(req);object(body,['position_id','changes','expected_revision']);
          send(res,200,{data:await getRepo().updateCouncilRole({position_id:body.position_id,changes:body.changes},{expectedRevision:expected(body),actorId:actor.id})});return true;
        }
        if(pathname==='/api/admin/governance/snapshot' && req.method==='GET'){send(res,200,{data:await getRepo().readCouncilDraft()});return true;}
        if(pathname==='/api/admin/governance/snapshot' && req.method==='PUT'){
          const body=await readJson(req);object(body,['data','expected_revision']);
          const revision=expected(body);
          send(res,200,{data:await getRepo().saveCouncilDraft(body.data,{expectedRevision:revision,actorId:actor.id})});return true;
        }
        if(pathname==='/api/admin/governance/snapshot/publish' && req.method==='POST'){
          const body=await readJson(req);object(body,['expected_revision']);
          const revision=expected(body);
          send(res,200,{data:await getRepo().publishCouncil({expectedRevision:revision,actorId:actor.id})});return true;
        }
        if(pathname==='/api/admin/governance/snapshot/reconcile' && req.method==='POST'){
          const body=await readJson(req);object(body,['data','expected_revision']);
          const revision=expected(body);
          send(res,200,{data:await getRepo().reconcileCouncilDraft(body.data,{expectedRevision:revision,actorId:actor.id})});return true;
        }
        if(pathname.startsWith('/api/admin/governance/'))return send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Use the council snapshot read, save, reconcile or publish operation. Permanent deletion is disabled.'}}),true;
        if(pathname==='/api/admin/snapshot'&&req.method==='GET'){send(res,200,{data:await getRepo().readDraft()});return true;}
        if(pathname==='/api/admin/snapshot'&&req.method==='PUT'){
          const body=await readJson(req);object(body,['data','expected_revision']);
          send(res,200,{data:await getRepo().saveDraft(body.data,{expectedRevision:expected(body),actorId:actor.id})});return true;
        }
        if(pathname==='/api/admin/snapshot/publish'&&req.method==='POST'){
          const body=await readJson(req);object(body,['expected_revision']);
          send(res,200,{data:await getRepo().publish({expectedRevision:expected(body),actorId:actor.id})});return true;
        }
        const review=/^\/api\/admin\/documents\/([A-Za-z0-9_-]+)\/review-link$/.exec(pathname);
        if(review&&req.method==='POST'){
          const body=await readJson(req);object(body,['url','expected_revision']);
          if(typeof body.url!=='string')throw new ContentError(400,'INVALID_INPUT','Review the exact current document URL.');
          send(res,200,{data:await getRepo().reviewLink(identifier(review[1]),body.url,{expectedRevision:expected(body),actorId:actor.id})});return true;
        }
        const match=/^\/api\/admin\/(staff-categories|staff|announcements|committees|meetings)(?:\/([A-Za-z0-9_-]+))?(?:\/(archive|restore|publish))?$/.exec(pathname);
        if(match){
          const key=collections[match[1]],id=match[2],action=match[3];
          if(req.method==='GET'&&!action){
            const snapshot=await getRepo().readDraft();
            if(id){const record=snapshot[key].find(r=>r.id===id);if(!record)throw new ContentError(404,'NOT_FOUND','Content record not found.');send(res,200,{data:record,revision:snapshot.revision});return true;}
            const query=new URL(req.url,'http://local').searchParams;
            for(const name of query.keys())if(!['limit','cursor'].includes(name))throw new ContentError(400,'INVALID_FILTER','Supported pagination parameters are limit and cursor.');
            const limit=Number(query.get('limit')||100),cursor=query.get('cursor')||'0';
            if(!Number.isInteger(limit)||limit<1||limit>200||!/^\d+$/.test(cursor))throw new ContentError(400,'INVALID_PAGINATION','Use limit 1–200 and the returned numeric cursor.');
            const rows=snapshot[key].slice().sort((a,b)=>Number(a.id)-Number(b.id)).filter(r=>Number(r.id)>Number(cursor));
            const data=rows.slice(0,limit);send(res,200,{data,revision:snapshot.revision,next_cursor:rows.length>limit?data.at(-1).id:null});return true;
          }
          if(action==='publish')throw new ContentError(409,'WORKSPACE_PUBLICATION_REQUIRED','Use the explicit workspace publish operation so related content is published atomically.');
          if((req.method==='POST'&&!id)||(req.method==='PATCH'&&id&&!action)||(req.method==='POST'&&id&&['archive','restore'].includes(action))){
            const body=await readJson(req);object(body,action?['expected_revision']:['record','expected_revision']);
            if(!action){
              if(!body.record||typeof body.record!=='object'||Array.isArray(body.record))throw new ContentError(400,'INVALID_INPUT','A record is required.');
              if(['id','revision','updated_at'].some(field=>Object.hasOwn(body.record,field)))throw new ContentError(400,'SERVER_FIELD','Identifiers and revision fields are assigned by the server.');
            }
            const revision=expected(body),snapshot=await getRepo().readDraft();
            if(snapshot.revision!==revision)throw new ContentError(409,'REVISION_CONFLICT','Reload database drafts before saving.');
            if(id){const index=snapshot[key].findIndex(r=>r.id===id);if(index<0)throw new ContentError(404,'NOT_FOUND','Content record not found.');
              if(action){if(['categories','committees'].includes(key))throw new ContentError(400,'ARCHIVE_UNSUPPORTED','Category and committee removal is not supported.');snapshot[key][index].status=action==='archive'?'archived':'draft';}
              // The repository validates the complete merged DTO against the collection schema.
              // Do not derive allowed PATCH fields from keys present in the old row: optional fields may be absent.
              else{snapshot[key][index]={...snapshot[key][index],...body.record,id};}
            }else{
              if(!body.record||typeof body.record!=='object'||Array.isArray(body.record))throw new ContentError(400,'INVALID_INPUT','A record is required.');
              if('id' in body.record||'revision' in body.record||'updated_at' in body.record)throw new ContentError(400,'SERVER_FIELD','New identifiers and revisions are assigned by the server.');
              snapshot[key].push({...body.record,id:`new-${randomUUID()}`,status:'draft'});
            }
            send(res,id?200:201,{data:await getRepo().saveDraft(snapshot,{expectedRevision:revision,actorId:actor.id})});return true;
          }
          send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Unsupported content operation.'}},{Allow:'GET, POST, PATCH'});return true;
        }
        if(pathname==='/api/admin/snapshot'||pathname==='/api/admin/snapshot/publish'||review){send(res,405,{error:{code:'METHOD_NOT_ALLOWED',message:'Unsupported HTTP method.'}});return true;}
      }
      throw new ContentError(404,'NOT_FOUND','API route not found.');
    }catch(error){
      if(res.destroyed||res.headersSent)return true;
      const known=error instanceof ContentError;
      if(!known)logger.error('Content API unavailable:',String(error?.code||error?.name||'Error').replace(/[^A-Z0-9_]/gi,'').slice(0,60));
      send(res,known?error.status:503,{error:{code:known?error.code:'CONTENT_UNAVAILABLE',message:known?error.message:(pathname.startsWith('/api/public/')?'Published content is temporarily unavailable. Please try again.':'Content services are unavailable. Reload database drafts before retrying a write; a failed connection may leave its outcome uncertain.'),fields:known?error.fields:{}}},known&&error.status===429?{'Retry-After':'60'}:{});
      return true;
    }
  };
}
