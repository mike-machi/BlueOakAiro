import type {GovernanceData, CouncilKind} from '../../data/governance-membership';
import {assertCouncilSnapshot} from './council-workspace';

export const COUNCIL_IMPORT_MAX_BYTES=1024*1024;
export interface CouncilImportState {data:GovernanceData;revision:number|null;dirty:boolean;enabled:boolean;busy:boolean}
export interface CouncilImportPreview {
  data:GovernanceData; expectedRevision:number;
  counts:{kind:CouncilKind;existing:number;added:number;total:number}[];
  changes:{record:string;field:string;before:string;after:string}[];
  councils:{key:'bocc'|'bofc'|'bopc';people:number;roles:number;assignments:number;vacancies:number}[];
}
const kinds:CouncilKind[]=['people','positions','appointments'];
const meta=['id','status','reviewed','review_note','source_url'];
const fields={
  people:['display_name','public_email','bio','image','imageAlt'],
  positions:['committee_key','section','role','representation','grade_label','classroom_label','teacher_label','sort_order','show_vacancy'],
  appointments:['person_id','position_id','term_start','term_end','nominated','school_year','note','email_override','show_email','show_photo'],
};
function object(value:unknown,allowed:string[]):asserts value is Record<string,unknown>{
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(k=>!allowed.includes(k)))throw Error('Unexpected file format or fields. Choose a prepared draft-request JSON, not a session backup or sandbox export.');
}
function url(value:string){
  if(!value)return;
  if(value.length>2048||/[\\\s]/.test(value))throw Error('A roster link is unsafe. Existing drafts were not changed.');
  if(value.startsWith('/')&&!value.startsWith('//'))return;
  try{const u=new URL(value);if(u.protocol==='https:'&&!u.username&&!u.password)return;}catch{/* rejected below */}
  throw Error('Roster links must be HTTPS or root-relative paths.');
}
export function assertCouncilImportReady(state:CouncilImportState){
  if(!state.enabled||state.busy)throw Error('Council access must be enabled and idle before importing.');
  if(state.revision===null||state.revision<1)throw Error('Explicitly load an existing saved council revision before importing. Initial reconciliation is not an import action.');
  if(state.dirty)throw Error('Save or back up your unsaved edits before importing. No session edits were replaced.');
}
/** Pure file inspection only: no fetch, storage, database, session mutation, save or publication. */
export function previewCouncilImport(text:string,state:CouncilImportState):CouncilImportPreview{
  assertCouncilImportReady(state);
  if(new TextEncoder().encode(text).byteLength>COUNCIL_IMPORT_MAX_BYTES)throw Error('The prepared JSON must be no larger than 1 MiB.');
  let file:unknown;try{file=JSON.parse(text);}catch{throw Error('This is not valid JSON. Existing drafts were not changed.');}
  object(file,['data','expected_revision']);
  if(!Number.isSafeInteger(file.expected_revision)||file.expected_revision!==state.revision)throw Error('The file revision does not match the loaded council revision. Do not change the number: prepare a new matched file from a fresh backup.');
  object(file.data,['schema_version',...kinds]);
  if(file.data.schema_version!==undefined&&file.data.schema_version!==2)throw Error('Prepared imports require council schema version 2.');
  for(const kind of kinds){
    const rows=file.data[kind];
    if(!Array.isArray(rows)||rows.length>1000)throw Error('Invalid or oversized council record list.');
    for(const row of rows)object(row,[...meta,...fields[kind]]);
  }
  const snapshot=assertCouncilSnapshot({...file.data,schema_version:2,revision:state.revision});
  const data:GovernanceData={people:snapshot.people,positions:snapshot.positions,appointments:snapshot.appointments};
  if(!data.positions.length)throw Error('The prepared file has no current council roles.');
  for(const kind of kinds){
    for(const row of data[kind]){
      if(row.status!=='draft')throw Error('Current-roster imports must contain draft records only, with no archived history or published rows.');
      const record=row as unknown as Record<string,unknown>;
      for(const [key,value] of Object.entries(record)){
        if(typeof value!=='string')continue;
        const limit=key==='bio'?6000:['review_note','note'].includes(key)?3000:['image','source_url'].includes(key)?2048:key==='imageAlt'?300:key==='school_year'?32:['public_email','email_override'].includes(key)?254:255;
        if(value.length>limit||/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(value))throw Error('A council text field is invalid or too long.');
        if(['id','person_id','position_id'].includes(key)&&!/^[A-Za-z0-9][A-Za-z0-9_-]{0,159}$/.test(value))throw Error('A council identifier is invalid.');
        if(['source_url','image'].includes(key))url(value.trim());
        if(['public_email','email_override'].includes(key)&&value.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim()))throw Error('A public email is invalid.');
        record[key]=value.trim();
      }
    }
    if(state.data[kind].some(old=>!data[kind].some(row=>row.id===old.id)))throw Error('The prepared file would remove existing GoDaddy record IDs. Match the file to the destination backup; permanent deletion is not supported.');
  }
  if(data.people.some(p=>!p.display_name)||data.positions.some(p=>!p.role))throw Error('People and roles need names.');
  for(const p of data.positions){
    if(p.sort_order<0||p.sort_order>100000||((p.committee_key==='bopc')===(p.section==='members')))throw Error('A council role has invalid ordering or section.');
  }
  const occupied=new Set<string>();
  for(const a of data.appointments){
    if(a.show_email||a.show_photo)throw Error('Prepared current-roster imports must leave email and photo display off. Review visibility separately after saving.');
    for(const m of [a.term_start,a.term_end,a.nominated])if(m&&!/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(m))throw Error('Dates must use YYYY-MM month precision.');
    if(a.term_start&&a.term_end&&a.term_start>a.term_end)throw Error('Term end cannot precede term start.');
    if(occupied.has(a.position_id))throw Error('A role has more than one current assignment.');
    occupied.add(a.position_id);
  }
  const changes:CouncilImportPreview['changes']=[];
  const display=(v:unknown)=>typeof v==='boolean'?(v?'On':'Off'):String(v??'')||'Not set';
  for(const kind of kinds)for(const old of state.data[kind]){
    const next=data[kind].find(row=>row.id===old.id)!;
    const before=old as unknown as Record<string,unknown>,after=next as unknown as Record<string,unknown>;
    const record=String(before.display_name||before.role||state.data.positions.find(p=>p.id===before.position_id)?.role||'Assignment');
    for(const key of Object.keys(after))if(key!=='id'&&after[key]!==before[key])changes.push({record,field:key.replace(/_/g,' '),before:display(before[key]),after:display(after[key])});
  }
  return {data,expectedRevision:state.revision!,changes,
    counts:kinds.map(kind=>({kind,existing:state.data[kind].length,added:data[kind].length-state.data[kind].length,total:data[kind].length})),
    councils:(['bocc','bofc','bopc'] as const).map(key=>{
      const positions=data.positions.filter(p=>p.committee_key===key),ids=new Set(positions.map(p=>p.id)),appointments=data.appointments.filter(a=>ids.has(a.position_id));
      return {key,people:new Set(appointments.map(a=>a.person_id)).size,roles:positions.length,assignments:appointments.length,vacancies:positions.filter(p=>p.show_vacancy&&!appointments.some(a=>a.position_id===p.id)).length};
    })};
}
