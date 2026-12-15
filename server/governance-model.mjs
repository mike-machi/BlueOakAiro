import { ContentError, object, identifier, contentUrl } from './content-model.mjs';
export const emptyGovernance = () => ({people:[],positions:[],appointments:[]});
const fail = message => { throw new ContentError(400,'INVALID_COUNCIL',message); };
const text = (v,key,max=255) => { if(v==null)return '';if(typeof v!=='string'||v.length>max||/[\u0000-\u001f]/.test(v.replace(/[\n\r\t]/g,'')))fail(`Invalid ${key}.`);return v.trim(); };
const email = v => {const s=text(v,'public email',254);if(s&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s))fail('Use a valid public email.');return s;};
const bool = (v,key) => {if(typeof v!=='boolean')fail(`${key} must be yes or no.`);return v;};
const month = v => {const s=text(v,'month',7);if(s&&!/^(19|20|21)\d{2}-(0[1-9]|1[0-2])$/.test(s))fail('Use YYYY-MM month precision.');return s;};
const meta=['id','status','reviewed','review_note','source_url'];
const base=r=>{if(!['draft','published','archived'].includes(r.status))fail('Invalid council editorial status.');return {id:identifier(r.id),status:r.status,reviewed:bool(r.reviewed,'Reviewed'),review_note:text(r.review_note,'review note',3000),source_url:contentUrl(r.source_url||'')};};
export function validateGovernance(raw,previous=null){
  object(raw,['people','positions','appointments','revision','schema_version'],'council');
  if(raw.schema_version!==undefined&&raw.schema_version!==2)fail('Council snapshots require schema version 2. Older content backups do not replace council membership.');
  const out=emptyGovernance();
  for(const k of Object.keys(out)){
    if(!Array.isArray(raw[k])||raw[k].length>1000)fail(`Invalid council ${k} list.`);
    const keys=k==='people'?['display_name','public_email','bio','image','imageAlt']:k==='positions'?['committee_key','section','role','representation','grade_label','classroom_label','teacher_label','sort_order','show_vacancy']:['person_id','position_id','term_start','term_end','nominated','school_year','note','email_override','show_email','show_photo'];
    out[k]=raw[k].map(r=>{
      object(r,[...meta,...keys],k);const b=base(r);
      if(k==='people') {const display_name=text(r.display_name,'display name');if(!display_name)fail('A person needs a display name.');return {...b,display_name,public_email:email(r.public_email),bio:text(r.bio,'public biography',6000),image:contentUrl(r.image||''),imageAlt:text(r.imageAlt,'photo description',300)};}
      if(k==='positions'){
        if(!['bocc','bofc','bopc'].includes(r.committee_key)||!['members','officers','liaisons','representatives'].includes(r.section)||((r.committee_key==='bopc')===(r.section==='members')))fail('Choose a supported council and section.');
        if(!Number.isSafeInteger(r.sort_order)||r.sort_order<0||r.sort_order>100000)fail('Position order must be a positive whole number or zero.');
        const role=text(r.role,'role');if(!role)fail('A position needs a role.');
        return {...b,committee_key:r.committee_key,section:r.section,role,representation:text(r.representation,'representation'),grade_label:text(r.grade_label,'grade'),classroom_label:text(r.classroom_label,'classroom'),teacher_label:text(r.teacher_label,'teacher context'),sort_order:r.sort_order,show_vacancy:bool(r.show_vacancy,'Show vacancy')};
      }
      const a={...b,person_id:identifier(r.person_id),position_id:identifier(r.position_id),term_start:month(r.term_start),term_end:month(r.term_end),nominated:month(r.nominated),school_year:text(r.school_year,'school year',32),note:text(r.note,'public appointment note',3000),email_override:email(r.email_override),show_email:bool(r.show_email,'Show email'),show_photo:bool(r.show_photo,'Show photo')};
      if(a.term_start&&a.term_end&&a.term_start>a.term_end)fail('Term end cannot precede its start.');return a;
    });
    if(new Set(out[k].map(r=>r.id)).size!==out[k].length)fail(`Duplicate council ${k} IDs.`);
    if(previous?.[k].some(old=>!out[k].some(r=>r.id===old.id)))fail('Permanent deletion is disabled. Archive council records instead.');
  }
  const occupied=new Set();
  for(const a of out.appointments){
    const person=out.people.find(p=>p.id===a.person_id),position=out.positions.find(p=>p.id===a.position_id);
    if(!person||!position)fail('Every appointment needs an existing person and position.');
    if(a.status!=='archived'){
      if(person.status==='archived'||position.status==='archived')fail('Archive active appointments before archiving their person or position.');
      if(occupied.has(a.position_id))fail('A position has more than one active appointment. Create separate positions for co-holders.');occupied.add(a.position_id);
    }
  }
  return out;
}
export function assertGovernancePublishable(data){
  // Authorized editors own roster accuracy. Publishing validates structure, not a second approval flag.
  validateGovernance(data);
}
export function publicGovernance(data){
  const raw=validateGovernance(data),positions=raw.positions.filter(p=>p.status==='published'),people=raw.people.filter(p=>p.status==='published');
  const appointments=raw.appointments.filter(a=>a.status==='published'&&positions.some(p=>p.id===a.position_id)&&people.some(p=>p.id===a.person_id));
  const strip=({status,reviewed,review_note,source_url,...r})=>r;
  return {people:people.filter(p=>appointments.some(a=>a.person_id===p.id)).map(p=>({...strip(p),public_email:appointments.some(a=>a.person_id===p.id&&a.show_email)?p.public_email:'',image:appointments.some(a=>a.person_id===p.id&&a.show_photo)?p.image:'',imageAlt:appointments.some(a=>a.person_id===p.id&&a.show_photo)?p.imageAlt:''})),positions:positions.filter(p=>p.show_vacancy||appointments.some(a=>a.position_id===p.id)).map(strip),appointments:appointments.map(a=>({...strip(a),email_override:a.show_email?a.email_override:''}))};
}
