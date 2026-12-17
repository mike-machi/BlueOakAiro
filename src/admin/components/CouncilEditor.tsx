import {useEffect,useState} from 'react';
import {Plus,Download,Search} from 'lucide-react';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {NativeSelect} from '../../components/ui/native-select';
import {Field,PreviewDialog,EmptyState} from './EditorUI';
import CouncilRoleForm from './CouncilRoleForm';
import CouncilImport from './CouncilImport';
import {councilCardDetails} from '../data/council-card-details';
import {createCouncilRole,editCouncilRole,replaceCouncilMember,saveCouncilRole,toggleCouncilRoleArchive,type CouncilRoleDraft} from '../data/council-role-editor';
import {useCouncil} from '../data/CouncilProvider';
import {usePreview} from '../data/PreviewProvider';
import {councilNames,type CouncilKey} from '../../data/governance-membership';
export default function CouncilEditor(){
  const c=useCouncil(),preview=usePreview();
  const [filter,setFilter]=useState('all'),[query,setQuery]=useState(''),[archived,setArchived]=useState(false);
  const [draft,setDraft]=useState<CouncilRoleDraft|null>(null),[error,setError]=useState(''),[replacingMember,setReplacingMember]=useState<string|undefined>();
  const [confirm,setConfirm]=useState<'load'|'publish'|null>(null);
  const [importPending,setImportPending]=useState(false);
  const formOpen=draft!==null;
  useEffect(()=>{c.setEditorPending(formOpen||importPending);return()=>c.setEditorPending(false);},[formOpen,importPending,c.setEditorPending]);
  const locked=formOpen||importPending||c.busy;
  const newRecord=()=>{setError('');setReplacingMember(undefined);setDraft(createCouncilRole(c.data,filter==='all'?'bocc':filter as CouncilKey));};
  const editRecord=(id:string,replace=false)=>{try{setError('');const value=editCouncilRole(c.data,id);setReplacingMember(replace?value.person.display_name:undefined);setDraft(replace?replaceCouncilMember(value):value);}catch(e){setError(e instanceof Error?e.message:'Unable to open this role.');}};
  const saveRecord=(value:CouncilRoleDraft)=>{if(c.busy||!c.enabled)return;c.setData(saveCouncilRole(c.data,value));setDraft(null);setReplacingMember(undefined);setError('');};
  const toggleArchive=(id:string)=>{try{c.setData(toggleCouncilRoleArchive(c.data,id));setError('');}catch(e){setError(e instanceof Error?e.message:'Unable to update this role.');}};
  const rows=c.data.positions.map(position=>{
    const appointment=c.data.appointments.find(a=>a.position_id===position.id&&a.status!=='archived');
    const person=appointment?c.data.people.find(p=>p.id===appointment.person_id):undefined;
    return {position,appointment,person};
  }).filter(({position,person})=>(archived||position.status!=='archived')&&(filter==='all'||position.committee_key===filter)&&[position.role,person?.display_name,councilNames[position.committee_key],position.representation,position.grade_label,position.classroom_label,position.teacher_label].filter(Boolean).join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.position.committee_key.localeCompare(b.position.committee_key)||a.position.sort_order-b.position.sort_order);
  return <section className="admin-page council-editor" aria-labelledby="council-heading">
    <header className="admin-page-header"><div><p className="admin-eyebrow">Governance directory</p><h1 id="council-heading">Council Membership</h1><p className="admin-muted">Private council drafts, separate from staff, announcements and meetings.</p></div><Button variant="outline" disabled={locked} onClick={c.backup}><Download size={16}/>Back up council session</Button></header>
    {c.error&&<p role="alert" className="admin-error">{c.error}</p>}
    {c.message&&<p role="status" className="admin-banner">{c.message}</p>}
    {!preview.databaseStatus?<div className="admin-panel admin-stack"><div className="admin-loading"/><p role="status">Checking feature availability. No council records have been requested.</p>{preview.databaseError&&<p role="alert" className="admin-error">{preview.databaseError}</p>}<Button variant="outline" onClick={()=>void preview.checkDatabaseStatus()}>Retry status check</Button></div>:
    !c.enabled?<EmptyState title="Council editing is not enabled" action={<Button variant="outline" onClick={()=>void preview.checkDatabaseStatus()}>Check availability</Button>}>The interface is prepared, but council database access remains locked until separately approved schema and activation work. No roster has been loaded or inserted. Do not enable flags as part of this transfer.</EmptyState>:<>
      <section className="admin-panel admin-stack" aria-label="Council database actions" aria-busy={c.busy}>
        <div className="admin-row admin-wrap"><Button variant="outline" disabled={locked} onClick={()=>{if(c.dirty)setConfirm('load');else void c.load();}}>{c.revision===null?'Load saved council drafts':'Reload council drafts'}</Button><Button disabled={locked||c.revision===null||!c.dirty} onClick={()=>void c.save()}>Save council drafts</Button><Button variant="outline" disabled={locked||c.revision===null||c.dirty} onClick={()=>setConfirm('publish')}>Publish saved council snapshot</Button></div>
        <p className="admin-help">{c.revision===null?'Not loaded — no roster data is assumed.':`Loaded council revision ${c.revision}${c.dirty?' · Unsaved session edits':''}.`} Saving is private. Publishing applies all three councils together; staff, announcements and meetings are not published by this action. Public roster integration is a later batch.</p>
        <CouncilImport disabled={formOpen||c.busy||confirm!==null} onPendingChange={setImportPending}/>
        {c.busy&&<div role="status" aria-label="Waiting for council service"><div className="admin-loading"/><div className="admin-loading"/></div>}
      </section>
      {c.revision===null?<EmptyState title="Load council drafts to begin" action={<Button disabled={c.busy} onClick={()=>void c.load()}>Load saved council drafts</Button>}>Loading is explicit. This page does not automatically reconcile, seed or import a roster.</EmptyState>:<>
        <div className="admin-toolbar"><Field label="Council" htmlFor="council-filter"><NativeSelect id="council-filter" value={filter} disabled={locked} onChange={e=>setFilter(e.target.value)}><option value="all">All councils</option>{Object.entries(councilNames).map(([id,name])=><option key={id} value={id}>{name}</option>)}</NativeSelect></Field><Field label="Search names or roles" htmlFor="council-search"><div className="admin-row"><Search size={16}/><Input id="council-search" value={query} onChange={e=>setQuery(e.target.value)}/></div></Field><label className="council-check"><Input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/><span>Show archived roles</span></label></div>
        {error&&<p role="alert" className="admin-error">{error}</p>}
        {!draft&&<Button className="self-start" disabled={locked} onClick={newRecord}><Plus size={16}/>Add role</Button>}
        {draft&&<CouncilRoleForm key={draft.position.id} initial={draft} replacingMember={replacingMember} data={c.data} busy={c.busy||!c.enabled} photoEnabled={preview.databaseStatus.photo_uploads_enabled===true&&!c.busy} onSave={saveRecord} onCancel={()=>{setDraft(null);setReplacingMember(undefined);setError('');}}/>}
        {!draft&&(!rows.length?<EmptyState title={c.data.positions.length?'No matching roles':'No saved council roles'} action={<Button variant="outline" disabled={locked} onClick={newRecord}>Add role</Button>}>{c.data.positions.length?'Try another filter.':'Create a role manually. No bundled roster or proposed contact details are inserted.'}</EmptyState>:<div className="council-records">{rows.map(({position,appointment,person})=><article key={position.id} className="council-record" data-council={position.committee_key}>
      <div className="admin-row admin-between admin-wrap"><span className="council-record-committee">{councilNames[position.committee_key]}</span>{position.status==='archived'&&<span className="admin-badge admin-badge-muted">Archived</span>}</div>
      <div className="council-record-info"><h2>{position.role}</h2></div>
      <p className="council-record-member"><span className="council-record-label">{position.status==='archived'?'Seat status':'Member'}</span>{position.status==='archived'?'Archived role':person?.display_name||'Vacant'}{!person&&position.status!=='archived'&&!position.show_vacancy&&<span className="admin-help">Hidden on public roster</span>}</p>
      <dl className="council-record-details">{councilCardDetails(position,appointment).map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="admin-row admin-wrap council-record-actions">{position.status!=='archived'&&<><Button size="sm" variant="outline" aria-label={'Edit '+position.role+' — '+councilNames[position.committee_key]} disabled={locked} onClick={()=>editRecord(position.id)}>Edit</Button>{person&&<Button size="sm" variant="outline" aria-label={'Replace '+person.display_name+' as '+position.role+' — '+councilNames[position.committee_key]} title="Assign a new member to this role and keep the previous membership in history" disabled={locked} onClick={()=>editRecord(position.id,true)}>Replace</Button>}</>}<Button size="sm" variant="ghost" aria-label={(position.status==='archived'?'Restore ':'Archive ')+position.role+' — '+councilNames[position.committee_key]} disabled={locked} onClick={()=>toggleArchive(position.id)}>{position.status==='archived'?'Restore':'Archive'}</Button></div>
    </article>)}</div>)}
      </>}
    </>}
    <PreviewDialog open={confirm!==null} onOpenChange={open=>{if(!open&&!c.busy)setConfirm(null);}} title={confirm==='load'?'Replace unsaved council edits?':'Publish the saved council snapshot?'} description={confirm==='load'?'Reloading replaces this session with saved council drafts. Download a backup first.':'This explicitly publishes the saved database roster for all three councils together. It does not publish staff, announcements or meetings, and does not activate the public roster integration.'}><div className="admin-stack"><Button variant="outline" disabled={c.busy} onClick={c.backup}>Download council backup</Button><Button variant="ghost" disabled={c.busy} onClick={()=>setConfirm(null)}>Cancel</Button><Button disabled={c.busy||!c.enabled} onClick={async()=>{if(await (confirm==='load'?c.load(true):c.publish()))setConfirm(null);}}>{confirm==='load'?'Replace session with saved drafts':'Publish saved council snapshot'}</Button></div></PreviewDialog>
  </section>;
}
