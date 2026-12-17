import {useState, type FormEvent, type ReactNode} from 'react';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {Textarea} from '../../components/ui/textarea';
import {NativeSelect} from '../../components/ui/native-select';
import {Field} from './EditorUI';
import PhotoField from './PhotoField';
import {downloadBlob} from '../../lib/download';
import {councilNames, type CouncilKey, type CouncilSection, type GovernanceData} from '../../data/governance-membership';
import type {CouncilRoleDraft} from '../data/council-role-editor';

import {councilRoleFields, councilFieldGuidance, roleFieldDescriptions} from '../data/council-role-fields';

function ExplainedField({id,label,hint,children}:{id:string;label:string;hint:string;children:ReactNode}){
  return <Field label={label} htmlFor={id}>{children}<p id={id+'-hint'} className="admin-help">{hint}</p></Field>;
}

interface Props {
  initial: CouncilRoleDraft;
  replacingMember?: string;
  data: GovernanceData;
  busy: boolean;
  photoEnabled: boolean;
  onSave: (draft: CouncilRoleDraft) => void | boolean | Promise<void | boolean>;
  onCancel: () => void;
  live?: boolean;
  revision?: number | null;
}
export default function CouncilRoleForm({initial,replacingMember,data,busy,photoEnabled,onSave,onCancel,live=false,revision}:Props){
  const [draft,setDraft]=useState(initial),[error,setError]=useState('');
  const [photoBusy,setPhotoBusy]=useState(false),[photoPending,setPhotoPending]=useState(false);
  const {position:pos,person:p,appointment:a}=draft;
  const editing=data.positions.some(r=>r.id===pos.id);
  const replacing=replacingMember!==undefined;
  const patchPosition=(value:Partial<typeof pos>)=>setDraft(old=>({...old,position:{...old.position,...value}}));
  const patchPerson=(value:Partial<typeof p>)=>setDraft(old=>({...old,person:{...old.person,...value}}));
  const patchAppointment=(value:Partial<typeof a>)=>setDraft(old=>({...old,appointment:{...old.appointment,...value}}));
  const submit=async(event:FormEvent)=>{
    event.preventDefault();if(busy||photoBusy||photoPending)return;
    setError('');try{if(await onSave(draft)===false)setError('The update was not confirmed. Your entries are still here. Download this edit before cancelling or reloading.');}catch(e){setError(e instanceof Error?e.message:'Check the role and member fields.');}
  };
  const backupEdit=()=>downloadBlob(new Blob([JSON.stringify({schema_version:2,scope:'council-role-edit-recovery',expected_revision:revision,editor:draft},null,2)],{type:'application/json'}),'council-role-edit-recovery.json');
  const fields=councilRoleFields(pos,a);
  const positionField=(key:typeof fields.positionFields[number])=>{
    const meta=roleFieldDescriptions[key];
    return <ExplainedField key={key} {...meta}><Input id={meta.id} aria-describedby={meta.id+'-hint'} maxLength={255} value={pos[key]} placeholder={meta.placeholder} onChange={e=>patchPosition({[key]:e.target.value})}/></ExplainedField>;
  };
  const memberField=(key:typeof fields.memberFields[number])=>{
    const meta=roleFieldDescriptions[key],month=key!=='school_year';
    return <ExplainedField key={key} {...meta}><Input id={meta.id} aria-describedby={meta.id+'-hint'} type="text" pattern={month?'(19|20|21)[0-9]{2}-(0[1-9]|1[0-2])':undefined} title={month?'Use YYYY-MM, for example 2028-08 for August 2028; or leave blank.':undefined} maxLength={month?7:32} value={a[key]} placeholder={month?'YYYY-MM, e.g. 2028-08':'For example, 2026–2027'} onChange={e=>patchAppointment({[key]:e.target.value})}/></ExplainedField>;
  };
  const hasOtherFields=fields.otherPositionFields.length>0||(!draft.vacant&&fields.otherMemberFields.length>0);
  return <form onSubmit={submit} className="admin-panel admin-stack council-form" aria-label={replacing?'Replace committee member':editing?'Edit committee role':'Add committee role'}>
    <div className="admin-row admin-between admin-wrap"><h2 className="admin-section-title">{replacing?'Replace member':editing?'Edit role':'Add role'}</h2><span className="admin-help">Changes apply only to this role.</span></div>
    {replacing&&<p className="admin-help">Replacing <strong>{replacingMember}</strong> as <strong>{initial.position.role}</strong>. Enter the incoming member’s details below. The previous membership is kept in history when you save this edit. Cancel leaves the current member unchanged.</p>}
    {error&&<div className="admin-stack"><p role="alert" className="admin-error">{error}</p><Button type="button" variant="outline" disabled={busy||photoBusy} onClick={backupEdit}>Download this edit</Button></div>}
    <p className="council-field-guide">{councilFieldGuidance[pos.committee_key]} All fields below are optional unless marked required.</p>
    <div className="council-edit-grid"><div className="council-edit-column">
    <fieldset disabled={busy||photoBusy} className="council-fields council-edit-section">
      <legend className="council-form-legend">Role & placement</legend>
      <ExplainedField id="role-committee" label="Committee (required)" hint="Selects the public roster and which fields apply to this role."><NativeSelect id="role-committee" aria-describedby="role-committee-hint" value={pos.committee_key} onChange={e=>patchPosition({committee_key:e.target.value as CouncilKey,section:e.target.value==='bopc'?'officers':'members'})}>{Object.entries(councilNames).map(([key,name])=><option key={key} value={key}>{name}</option>)}</NativeSelect></ExplainedField>
      <ExplainedField id="role-label" label="Role / seat (required)" hint="The public title of the seat, not the person’s name."><Input id="role-label" aria-describedby="role-label-hint" required maxLength={255} value={pos.role} placeholder={pos.committee_key==='bopc'?'For example, PC Chair or Class representative':'For example, Treasurer or Parent Member'} onChange={e=>patchPosition({role:e.target.value})}/></ExplainedField>
      {pos.committee_key==='bopc'&&<ExplainedField id="role-section" label="Roster section" hint="Officers: leadership roles. Liaisons: links to staff or councils. Representatives: parents representing a class or grade."><NativeSelect id="role-section" aria-describedby="role-section-hint" value={pos.section} onChange={e=>patchPosition({section:e.target.value as CouncilSection})}><option value="officers">Officers</option><option value="liaisons">Liaisons</option><option value="representatives">Representatives</option></NativeSelect></ExplainedField>}
      <ExplainedField id="role-member-status" label="Member status" hint="Filled assigns a member. Vacant keeps the seat without listing a person; the previous membership is retained in history."><NativeSelect id="role-member-status" aria-describedby="role-member-status-hint" value={draft.vacant?'vacant':'filled'} onChange={e=>{const vacant=e.target.value==='vacant';setDraft(old=>({...old,vacant,position:{...old.position,show_vacancy:vacant?true:old.position.show_vacancy}}));}}><option value="filled">Filled</option><option value="vacant">Vacant</option></NativeSelect></ExplainedField>
      {draft.vacant&&<label className="council-check council-full"><Input type="checkbox" checked={pos.show_vacancy} onChange={e=>patchPosition({show_vacancy:e.target.checked})}/><span>Show vacant role on the public roster</span></label>}
      {fields.positionFields.map(positionField)}
      <ExplainedField id="role-order" label="Display order (required)" hint="Lower numbers appear first within this committee and roster section. Start at 0; gaps are fine. This number is not shown publicly."><Input id="role-order" aria-describedby="role-order-hint" type="number" required min={0} max={100000} step={1} value={pos.sort_order} onChange={e=>patchPosition({sort_order:Number(e.target.value)})}/></ExplainedField>
    </fieldset>
    {!draft.vacant&&<fieldset disabled={busy} className="council-photo-section">
      <PhotoField key={p.id} name={p.display_name} image={p.image} imageAlt={p.imageAlt} enabled={photoEnabled&&!busy} onChange={value=>patchPerson({image:value.image||'',imageAlt:value.imageAlt||''})} onBusyChange={setPhotoBusy} onPendingChange={setPhotoPending}/>
      <label className="council-check"><Input type="checkbox" checked={a.show_photo} disabled={photoBusy} onChange={e=>patchAppointment({show_photo:e.target.checked})}/><span>Show photo on this role’s public card</span></label>
      <p className="admin-help">Uploading does not automatically display a photo. Enable this option to use it; otherwise the roster shows initials. The photo description is alternative text for screen readers.</p>
    </fieldset>}
    </div><div className="council-edit-column">
    {!draft.vacant?<>
      <fieldset disabled={busy||photoBusy} className="council-fields council-edit-section">
        <legend className="council-form-legend">Member & service</legend>
        <ExplainedField id="role-member-name" label="Name (required)" hint="The member’s name as it should appear publicly."><Input id="role-member-name" aria-describedby="role-member-name-hint" required maxLength={255} value={p.display_name} onChange={e=>patchPerson({display_name:e.target.value})}/></ExplainedField>
        <ExplainedField id="role-member-email" label="Email (optional)" hint="Contact address for this role. Enable Show email below to display a mail link on the public card."><Input id="role-member-email" aria-describedby="role-member-email-hint" type="email" maxLength={254} value={draft.email} onChange={e=>setDraft(old=>({...old,email:e.target.value}))}/></ExplainedField>
        <label className="council-check council-full"><Input type="checkbox" checked={a.show_email} disabled={!draft.email.trim()} onChange={e=>patchAppointment({show_email:e.target.checked})}/><span>Show email on this role’s public card</span></label>
        {fields.memberFields.map(memberField)}
        <div className="council-full"><ExplainedField id="role-existing-member" label="Fill from an existing member (optional)" hint="Copies profile details instead of typing them again. This role keeps its own dates and display options; later edits here do not change the member’s other roles."><NativeSelect id="role-existing-member" aria-describedby="role-existing-member-hint" value="" onChange={e=>{const member=data.people.find(row=>row.id===e.target.value);if(member){setDraft(old=>({...old,person:structuredClone(member),email:member.public_email}));setPhotoPending(false);}}}><option value="">Enter details manually, or choose a member</option>{data.people.filter(row=>row.status!=='archived').map(row=><option key={row.id} value={row.id}>{row.display_name}</option>)}</NativeSelect></ExplainedField></div>
      </fieldset>
      <fieldset disabled={busy||photoBusy} className="council-fields council-edit-section">
        <legend className="council-form-legend">Public profile</legend>
        <div className="council-full"><ExplainedField id="role-bio" label="Biography (optional)" hint="A short introduction to the member. Appears on the public card for this role; do not enter private information."><Textarea id="role-bio" aria-describedby="role-bio-hint" rows={3} maxLength={6000} value={p.bio} onChange={e=>patchPerson({bio:e.target.value})}/></ExplainedField></div>
        <div className="council-full"><ExplainedField id="role-note" label="Public note (optional)" hint="Extra information about this membership, shown below the other details on the public card. Not an internal note."><Textarea id="role-note" aria-describedby="role-note-hint" rows={2} maxLength={3000} value={a.note} onChange={e=>patchAppointment({note:e.target.value})}/></ExplainedField></div>
      </fieldset>
    </>:<div className="council-vacancy-note"><h3>Vacant seat</h3><p className="admin-help">No member details or photo are needed. Choose whether to show the vacancy on the public roster, or switch Member status to Filled to add someone.</p></div>}
    </div></div>
    {hasOtherFields&&<fieldset disabled={busy||photoBusy} className="council-fields council-edit-section"><legend className="council-form-legend">Other saved details</legend><p className="admin-help council-full">These fields already contain values, but are not normally used for this committee or section. They are kept unchanged unless you edit them. Clear a value if it should no longer appear on the public roster.</p>{fields.otherPositionFields.map(positionField)}{!draft.vacant&&fields.otherMemberFields.map(memberField)}</fieldset>}
    <div className="admin-row admin-wrap"><Button type="submit" disabled={photoBusy||photoPending||busy}>{busy?'Saving…':live?'Save and update website':'Done'}</Button><Button type="button" variant="ghost" disabled={photoBusy||busy} onClick={onCancel}>Cancel</Button><span className="admin-help">{live?'Saving updates this role on the public website. Cancel leaves it unchanged.':'Save drafts when you’ve finished editing.'}</span></div>
  </form>;
}
