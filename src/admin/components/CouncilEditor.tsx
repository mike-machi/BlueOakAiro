import {useEffect,useRef,useState} from 'react';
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
  const [confirm,setConfirm]=useState<'load'|'publish'|'live'|null>(null);
  const [archiveId,setArchiveId]=useState<string|null>(null);
  const [importPending,setImportPending]=useState(false);
  const attempted=useRef(false),returnFocus=useRef('council-add-role');
  const bulk=c.mode==='bulk';
  useEffect(()=>{if(c.enabled&&!attempted.current){attempted.current=true;void c.loadLive();}},[c.enabled,c.loadLive]);
  const closeForm=()=>{setDraft(null);setReplacingMember(undefined);setError('');requestAnimationFrame(()=>{(document.getElementById(returnFocus.current)||document.getElementById('council-add-role'))?.focus();});};
  const formOpen=draft!==null;
  useEffect(()=>{c.setEditorPending(formOpen||importPending);return()=>c.setEditorPending(false);},[formOpen,importPending,c.setEditorPending]);
  const locked=formOpen||importPending||c.busy;
  const newRecord=()=>{returnFocus.current='council-add-role';setError('');setReplacingMember(undefined);setDraft(createCouncilRole(c.data,filter==='all'?'bocc':filter as CouncilKey));};
  const editRecord=(id:string,replace=false)=>{try{returnFocus.current='council-edit-'+id;setError('');const value=editCouncilRole(c.data,id);setReplacingMember(replace?value.person.display_name:undefined);setDraft(replace?replaceCouncilMember(value):value);}catch(e){setError(e instanceof Error?e.message:'Unable to open this role.');}};
  const saveRecord=async(value:CouncilRoleDraft)=>{
    if(c.busy||!c.enabled)return false;
    const next=saveCouncilRole(c.data,value);
    if(bulk)c.setData(next);else if(!await c.updateRole(next,value.position.id))return false;
    closeForm();return true;
  };
  const toggleArchive=async(id:string)=>{try{const next=toggleCouncilRoleArchive(c.data,id);if(bulk)c.setData(next);else if(!await c.updateRole(next,id))return;setArchiveId(null);setError('');}catch(e){setError(e instanceof Error?e.message:'Unable to update this role.');}};
  const rows=c.data.positions.map(position=>{
    const appointment=c.data.appointments.find(a=>a.position_id===position.id&&a.status!=='archived');
    const person=appointment?c.data.people.find(p=>p.id===appointment.person_id):undefined;
    return {position,appointment,person};
  }).filter(({position,person})=>(archived||position.status!=='archived')&&(filter==='all'||position.committee_key===filter)&&[position.role,person?.display_name,councilNames[position.committee_key],position.representation,position.grade_label,position.classroom_label,position.teacher_label].filter(Boolean).join(' ').toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>a.position.committee_key.localeCompare(b.position.committee_key)||a.position.sort_order-b.position.sort_order);
  return <section className="admin-page council-editor" aria-labelledby="council-heading">
    <header className="admin-page-header"><div><p className="admin-eyebrow">Governance directory</p><h1 id="council-heading">Council Membership</h1><p className="admin-muted">{bulk?'Bulk roster preparation — changes stay private until you publish.':'Your current council roster. Edit a role, then save once to update the website.'}</p></div><Button variant="outline" disabled={locked} onClick={c.backup}><Download size={16}/>Back up council session</Button></header>
    {c.error&&<p role="alert" className="admin-error">{c.error}</p>}
    {c.message&&<p role="status" className="admin-banner">{c.message}</p>}
    {!preview.databaseStatus?<div className="admin-panel admin-stack"><div className="admin-loading"/><p role="status">Checking feature availability. No council records have been requested.</p>{preview.databaseError&&<p role="alert" className="admin-error">{preview.databaseError}</p>}<Button variant="outline" onClick={()=>void preview.checkDatabaseStatus()}>Retry status check</Button></div>:
    !c.enabled?<EmptyState title="Council editing is not enabled" action={<Button variant="outline" onClick={()=>void preview.checkDatabaseStatus()}>Check availability</Button>}>The interface is prepared, but council database access remains locked until separately approved schema and activation work. No roster has been loaded or inserted. Do not enable flags as part of this transfer.</EmptyState>:<>
      <section className="admin-panel admin-stack" aria-label={bulk?'Bulk roster tools':'Current council roster'} aria-busy={c.busy}>
        {bulk?<>
          <div className="admin-row admin-wrap"><Button variant="outline" disabled={locked} onClick={()=>{if(c.dirty)setConfirm('load');else void c.load();}}>Reload council drafts</Button><Button disabled={locked||c.revision===null||!c.dirty} onClick={()=>void c.save()}>Save council drafts</Button><Button variant="outline" disabled={locked||c.revision===null||c.dirty} onClick={()=>setConfirm('publish')}>Publish saved council snapshot</Button><Button variant="ghost" disabled={locked} onClick={()=>{if(c.dirty)setConfirm('live');else void c.loadLive();}}>Return to current roster</Button></div>
          <p className="admin-help">Bulk preparation is separate from everyday editing. Saving is private; publishing updates all three councils together. Staff, announcements and meetings are unchanged.</p>
          <CouncilImport disabled={formOpen||c.busy||confirm!==null} onPendingChange={setImportPending}/>
        </>:<>
          <div className="admin-row admin-between admin-wrap"><p className="admin-help">{c.revision===null?'Loading your current roster…':'Changes go live only when you choose Save and update website.'}</p><div className="admin-row admin-wrap"><Button variant="ghost" disabled={locked} onClick={()=>void c.loadLive()}>Refresh roster</Button><Button variant="outline" disabled={locked||c.revision===null} onClick={()=>void c.load()}>Bulk roster tools</Button></div></div>
          {!c.liveEnabled&&<p role="alert" className="admin-error">Public council delivery is not enabled. Live updates are unavailable; no settings have been changed.</p>}
        </>}
        <p className="admin-help">{c.revision===null?'':`Council revision ${c.revision}${c.dirty?' · Unsaved bulk edits':''}.`}</p>
        {c.busy&&<div role="status" aria-label="Waiting for council service"><div className="admin-loading"/><div className="admin-loading"/></div>}
      </section>
      {c.revision===null?(c.busy?<div className="admin-panel admin-stack" aria-label="Loading council roster"><div className="admin-loading"/><div className="admin-loading"/><div className="admin-loading"/></div>:<EmptyState title="The roster could not be loaded" action={<Button disabled={c.busy} onClick={()=>void c.loadLive()}>Try again</Button>}>Your existing records have not been changed. Check your connection or sign in again, then retry.</EmptyState>):<>
        <div className="admin-toolbar"><Field label="Council" htmlFor="council-filter"><NativeSelect id="council-filter" value={filter} disabled={locked} onChange={e=>setFilter(e.target.value)}><option value="all">All councils</option>{Object.entries(councilNames).map(([id,name])=><option key={id} value={id}>{name}</option>)}</NativeSelect></Field><Field label="Search names or roles" htmlFor="council-search"><div className="admin-row"><Search size={16}/><Input id="council-search" value={query} onChange={e=>setQuery(e.target.value)}/></div></Field><label className="council-check"><Input type="checkbox" checked={archived} onChange={e=>setArchived(e.target.checked)}/><span>Show archived roles</span></label></div>
        {error&&<p role="alert" className="admin-error">{error}</p>}
        {!draft&&<Button id="council-add-role" className="self-start" disabled={locked||(!bulk&&!c.liveEnabled)} onClick={newRecord}><Plus size={16}/>Add role</Button>}
        {draft&&<CouncilRoleForm key={draft.position.id} initial={draft} replacingMember={replacingMember} data={c.data} busy={c.busy||!c.enabled} photoEnabled={preview.databaseStatus.photo_uploads_enabled===true&&!c.busy} onSave={saveRecord} onCancel={closeForm} live={!bulk} revision={c.revision}/>}
        {!draft&&(!rows.length?<EmptyState title={c.data.positions.length?'No matching roles':'No saved council roles'} action={<Button variant="outline" disabled={locked} onClick={newRecord}>Add role</Button>}>{c.data.positions.length?'Try another filter.':'Create a role manually. No bundled roster or proposed contact details are inserted.'}</EmptyState>:<div className="council-records">{rows.map(({position,appointment,person})=><article key={position.id} className="council-record" data-council={position.committee_key}>
      <div className="admin-row admin-between admin-wrap"><span className="council-record-committee">{councilNames[position.committee_key]}</span>{position.status==='archived'&&<span className="admin-badge admin-badge-muted">Archived</span>}</div>
      <div className="council-record-info"><h2>{position.role}</h2></div>
      <p className="council-record-member"><span className="council-record-label">{position.status==='archived'?'Seat status':'Member'}</span>{position.status==='archived'?'Archived role':person?.display_name||'Vacant'}{!person&&position.status!=='archived'&&!position.show_vacancy&&<span className="admin-help">Hidden on public roster</span>}</p>
      <dl className="council-record-details">{councilCardDetails(position,appointment).map(({label,value})=><div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="admin-row admin-wrap council-record-actions">{position.status!=='archived'&&<><Button id={'council-edit-'+position.id} size="sm" variant="outline" aria-label={'Edit '+position.role+' — '+councilNames[position.committee_key]} disabled={locked||(!bulk&&!c.liveEnabled)} onClick={()=>editRecord(position.id)}>Edit</Button>{person&&<Button size="sm" variant="outline" aria-label={'Replace '+person.display_name+' as '+position.role+' — '+councilNames[position.committee_key]} title="Assign a new member to this role and keep the previous membership in history" disabled={locked||(!bulk&&!c.liveEnabled)} onClick={()=>editRecord(position.id,true)}>Replace</Button>}</>}<Button size="sm" variant="ghost" aria-label={(position.status==='archived'?'Restore ':'Archive ')+position.role+' — '+councilNames[position.committee_key]} disabled={locked||(!bulk&&!c.liveEnabled)} onClick={()=>setArchiveId(position.id)}>{position.status==='archived'?'Restore':'Archive'}</Button></div>
    </article>)}</div>)}
      </>}
    </>}
    <PreviewDialog open={confirm!==null} onOpenChange={open=>{if(!open&&!c.busy)setConfirm(null);}} title={confirm==='publish'?'Publish the saved council snapshot?':'Replace unsaved bulk edits?'} description={confirm==='publish'?'This updates the public roster for all three councils with every saved bulk change. Staff, announcements and meetings are unchanged.':'Download a backup first. Returning or reloading replaces unsaved bulk edits; saved database drafts are retained.'}><div className="admin-stack"><Button variant="outline" disabled={c.busy} onClick={c.backup}>Download council backup</Button><Button variant="ghost" disabled={c.busy} onClick={()=>setConfirm(null)}>Cancel</Button><Button disabled={c.busy||!c.enabled} onClick={async()=>{if(await (confirm==='load'?c.load(true):confirm==='live'?c.loadLive(true):c.publish()))setConfirm(null);}}>{confirm==='publish'?'Publish saved council snapshot':confirm==='live'?'Return to current roster':'Replace session with saved drafts'}</Button></div></PreviewDialog>
    <PreviewDialog open={archiveId!==null} onOpenChange={open=>{if(!open&&!c.busy)setArchiveId(null);}} title={c.data.positions.find(p=>p.id===archiveId)?.status==='archived'?'Restore this role?':'Archive this role?'} description={bulk?'This stages the change in bulk drafts. Nothing changes publicly until you save and publish.':'This updates the public website immediately after confirmation. Archiving removes the role and ends its active membership; history is retained. Restoring returns an empty role, not its previous member.'}><div className="admin-stack">{c.error&&<p role="alert" className="admin-error">{c.error}</p>}<Button variant="ghost" disabled={c.busy} onClick={()=>setArchiveId(null)}>Cancel</Button><Button disabled={c.busy||!c.enabled} onClick={()=>{if(archiveId)void toggleArchive(archiveId);}}>{bulk?'Apply to bulk drafts':c.data.positions.find(p=>p.id===archiveId)?.status==='archived'?'Restore role and update website':'Archive role and update website'}</Button></div></PreviewDialog>
  </section>;
}
