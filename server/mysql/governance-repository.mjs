import {randomUUID,createHash} from 'node:crypto';
import {createLiveCouncil} from './council-live.mjs';
import {ContentError} from '../content-model.mjs';
import {managedPhotoId} from '../photos.mjs';
import {emptyGovernance,validateGovernance,assertGovernancePublishable,publicGovernance} from '../governance-model.mjs';
const keys=Object.keys(emptyGovernance());
const decode=v=>typeof v==='string'?JSON.parse(v):v;
export function createGovernanceRepository(getPool){
  async function state(c,lock=false){
    const [rows]=await c.execute(`SELECT revision,draft_revision_id,published_revision_id,import_sha256 FROM governance_state WHERE id=1${lock?' FOR UPDATE':''}`);
    if(!rows.length)throw new ContentError(503,'COUNCIL_SCHEMA_REQUIRED','Apply the council migration before using database membership.');
    const s=rows[0];
    const read=async id=>{if(!id)return emptyGovernance();const [r]=await c.execute('SELECT snapshot_json FROM governance_revisions WHERE id=?',[id]);if(!r.length)throw new ContentError(503,'COUNCIL_REVISION_MISSING','A council revision is missing. Restore the database before proceeding.');return validateGovernance(decode(r[0].snapshot_json));};
    return {...s,draft:await read(s.draft_revision_id),published:await read(s.published_revision_id)};
  }
  const snapshot=(data,revision)=>({...data,schema_version:2,revision:Number(revision)});
  async function read(publicOnly){const c=await getPool().getConnection();try{await c.beginTransaction();const s=await state(c);await c.commit();return publicOnly?publicGovernance(s.published):snapshot(s.draft,s.revision);}catch(e){await c.rollback().catch(()=>{});throw e;}finally{c.release();}}
  async function write(raw,{expectedRevision,actorId},publish=false,reconcile=false){
    if(typeof actorId!=='string'||!actorId||actorId.length>160)throw new ContentError(403,'ACTOR_REQUIRED','A verified administrator identity is required.');
    if(!Number.isSafeInteger(expectedRevision)||expectedRevision<0)throw new ContentError(400,'REVISION_REQUIRED','Send the council revision returned by the database.');
    const c=await getPool().getConnection();
    try{
      await c.beginTransaction();const s=await state(c,true);
      const importHash=reconcile?createHash('sha256').update(JSON.stringify(validateGovernance(raw))).digest('hex'):null;
      if(reconcile&&s.import_sha256===importHash){await c.commit();return snapshot(s.draft,s.revision);}
      if(Number(s.revision)!==expectedRevision)throw new ContentError(409,'COUNCIL_REVISION_CONFLICT','Council drafts changed. Back up this session and reload before saving.');
      if(reconcile&&(s.revision!==0||keys.some(k=>s.draft[k].length)))throw new ContentError(409,'COUNCIL_RECONCILE_NOT_EMPTY','Initial council reconciliation is allowed only in an empty council workspace. Existing school content is not imported or changed.');
      let data=validateGovernance(publish?s.draft:raw,s.draft);
      if(publish)assertGovernancePublishable(data);
      for(const id of new Set(data.people.map(p=>managedPhotoId(p.image)).filter(Boolean))){const [r]=await c.execute('SELECT id FROM photo_assets WHERE id=?',[id]);if(!r.length)throw new ContentError(400,'PHOTO_NOT_FOUND','A council photo is missing. Upload it again before saving.');}
      const aliases={};
      for(const k of keys){
        const [rows]=await c.execute(`SELECT id,legacy_key FROM governance_${k}`);const byId=new Map(rows.map(r=>[r.id,r])),byKey=new Map(rows.map(r=>[r.legacy_key,r]));aliases[k]=new Map();const claimed=new Set();
        for(const r of data[k]){
          const source=r.id,old=byId.get(source)||byKey.get(source),id=old?.id||randomUUID();
          if(claimed.has(id))throw new ContentError(409,'COUNCIL_ID_ALIAS','Two council identifiers resolve to the same record. Reconcile them before saving.');claimed.add(id);aliases[k].set(source,id);r.id=id;
          if(k==='appointments'){r.person_id=aliases.people.get(r.person_id);r.position_id=aliases.positions.get(r.position_id);}
          if(r.status!=='archived')r.status=publish?'published':'draft';
          const record={id,legacy_key:old?.legacy_key||source,...(k==='positions'?{committee_key:r.committee_key}:{}),...(k==='appointments'?{person_id:r.person_id,position_id:r.position_id}:{}),record_json:JSON.stringify(r)};
          const columns=Object.keys(record),updates=columns.filter(n=>!['id','legacy_key'].includes(n));
          await c.execute(`INSERT INTO governance_${k} (${columns.join(',')}) VALUES (${columns.map(()=>'?').join(',')}) ON DUPLICATE KEY UPDATE ${updates.map(n=>n+'=?').join(',')}`,[...Object.values(record),...updates.map(n=>record[n])]);
        }
      }
      data=validateGovernance(data);
      const revision=Number(s.revision)+1,action=publish?'publish_council':reconcile?'reconcile_council':'save_council';
      const payload=snapshot(data,revision);
      const [result]=await c.execute('INSERT INTO governance_revisions (workspace_revision,action,snapshot_json,actor_id) VALUES (?,?,?,?)',[revision,action,JSON.stringify(payload),actorId]);
      await c.execute(`UPDATE governance_state SET revision=?,draft_revision_id=?${publish?',published_revision_id=?':''}${reconcile?',import_sha256=?':''} WHERE id=1`,[revision,result.insertId,...(publish?[result.insertId]:[]),...(reconcile?[importHash]:[])]);
      await c.execute('INSERT INTO activity_log (actor_id,action,entity_type,entity_id,revision,summary_json) VALUES (?,?,?,?,?,?)',[actorId,action,'council','membership',revision,JSON.stringify({scope:'all_councils',councils:['bocc','bofc','bopc'],...Object.fromEntries(keys.map(k=>[k,data[k].length]))})]);
      await c.commit();return payload;
    }catch(e){await c.rollback().catch(()=>{});throw e;}finally{c.release();}
  }
  // Public delivery reads only the publication pointer, never private draft payloads.
  async function readCouncilPublication(){
    const c=await getPool().getConnection();
    try{
      await c.beginTransaction();
      const [rows]=await c.execute('SELECT revision,draft_revision_id,published_revision_id,import_sha256 FROM governance_state WHERE id=1');
      if(!rows.length)throw new ContentError(503,'COUNCIL_SCHEMA_REQUIRED','Council membership is unavailable.');
      if(!rows[0].published_revision_id)throw new ContentError(503,'COUNCIL_NOT_PUBLISHED','Council membership has not been published yet.');
      const [published]=await c.execute('SELECT snapshot_json FROM governance_revisions WHERE id=?',[rows[0].published_revision_id]);
      if(!published.length)throw new ContentError(503,'COUNCIL_REVISION_MISSING','Published council membership is unavailable.');
      const result=publicGovernance(decode(published[0].snapshot_json));
      await c.commit();return result;
    }catch(error){await c.rollback().catch(()=>{});throw error;}finally{c.release();}
  }
  return {...createLiveCouncil({getPool,state,snapshot}),readCouncilPublication,readCouncilDraft:()=>read(false),readCouncilPublic:()=>read(true),saveCouncilDraft:(raw,opts)=>write(raw,opts),publishCouncil:opts=>write(null,opts,true),reconcileCouncilDraft:(raw,opts)=>write(raw,opts,false,true)};
}
