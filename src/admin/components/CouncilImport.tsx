import {useEffect,useRef,useState} from 'react';
import {Upload} from 'lucide-react';
import {Button} from '../../components/ui/button';
import {Input} from '../../components/ui/input';
import {councilNames,formatCouncilMonth} from '../../data/governance-membership';
import {useCouncil} from '../data/CouncilProvider';
import {COUNCIL_IMPORT_MAX_BYTES,previewCouncilImport,type CouncilImportPreview} from '../data/council-import';
import {PreviewDialog} from './EditorUI';

export default function CouncilImport({disabled,onPendingChange}:{disabled:boolean;onPendingChange:(pending:boolean)=>void}){
  const c=useCouncil(),input=useRef<HTMLInputElement>(null),generation=useRef(0);
  const [reading,setReading]=useState(false),[text,setText]=useState(''),[name,setName]=useState(''),[error,setError]=useState('');
  const [preview,setPreview]=useState<CouncilImportPreview|null>(null);
  useEffect(()=>()=>{generation.current++;onPendingChange(false);},[onPendingChange]);
  const clear=()=>{generation.current++;setReading(false);setText('');setName('');setPreview(null);onPendingChange(false);if(input.current)input.current.value='';};
  async function select(file:File|undefined){
    if(!file)return;
    const token=++generation.current;setError('');setPreview(null);setText('');setName(file.name);setReading(true);onPendingChange(true);
    try{
      if(disabled||!c.enabled||c.busy||c.dirty||c.revision===null)throw Error('Load saved council drafts and finish all edits before selecting a file.');
      if(file.size>COUNCIL_IMPORT_MAX_BYTES)throw Error('The prepared JSON must be no larger than 1 MiB.');
      const value=await file.text();if(token!==generation.current)return;
      const inspected=previewCouncilImport(value,{data:c.data,revision:c.revision,dirty:c.dirty,enabled:c.enabled,busy:c.busy});
      setText(value);setPreview(inspected);setReading(false);
    }catch(e){if(token!==generation.current)return;clear();setError(e instanceof Error?e.message:'Unable to inspect this JSON. Existing drafts were not changed.');}
  }
  return <div className="admin-stack">
    <div className="admin-row admin-wrap"><Button variant="outline" disabled={disabled||reading||!!preview||!c.enabled||c.revision===null||c.revision<1||c.dirty||c.busy} onClick={()=>input.current?.click()}><Upload size={16}/>Preview prepared roster import</Button><Input ref={input} hidden type="file" accept=".json,application/json" aria-label="Prepared council draft-request JSON" disabled={disabled||reading||!!preview||c.busy} onChange={e=>void select(e.target.files?.[0])}/></div>
    <p className="admin-help">Private file, maximum 1 MiB. Load saved drafts first. Only a destination-matched draft-request JSON is accepted. Reading and previewing do not save, upload, or publish anything.</p>
    {error&&<p role="alert" className="admin-error">{error}</p>}
    <PreviewDialog open={reading||preview!==null} onOpenChange={open=>{if(!open)clear();}} title="Review prepared council roster" description="All three councils are staged together. Nothing is saved or published by this dialog.">
      <div className="admin-stack">
        {reading?<div role="status"><div className="admin-loading"/><p>Reading and checking the private JSON…</p></div>:preview&&<>
          <p><strong>{name}</strong> · Matches loaded revision {preview.expectedRevision}.</p>
          <section className="admin-stack" aria-label="Import counts"><h3>Records after staging</h3>{preview.counts.map(row=><p key={row.kind}>{row.kind==='people'?'People':row.kind==='positions'?'Roles':'Assignments'}: <strong>{row.total}</strong> ({row.existing} existing IDs retained, {row.added} added).</p>)}</section>
          <section className="admin-stack" aria-label="Council totals"><h3>Current roster and vacancies</h3>{preview.councils.map(row=><p key={row.key}><strong>{councilNames[row.key]}</strong>: {row.people} people, {row.roles} roles, {row.assignments} assignments, {row.vacancies} vacancies.</p>)}</section>
          <p className="admin-banner">Draft records only. No archived history is imported. Email and photo display stay off for every assignment. Photo files are not transferred.</p>
          <section className="admin-stack" aria-label="Changes to existing records"><h3>Changes to existing records ({preview.changes.length})</h3>{preview.changes.length?preview.changes.map((change,i)=><p key={i}><strong>{change.record} — {change.field}</strong><br/>{change.before} → {change.after}</p>):<p>Existing record details are unchanged.</p>}</section>
          <section className="admin-stack" aria-label="Prepared roster details"><h3>Prepared roles</h3>{preview.councils.map(council=><div key={council.key} className="admin-stack"><h4>{councilNames[council.key]}</h4>{preview.data.positions.filter(p=>p.committee_key===council.key).sort((a,b)=>a.sort_order-b.sort_order).map(p=>{const a=preview.data.appointments.find(x=>x.position_id===p.id),person=preview.data.people.find(x=>x.id===a?.person_id);return <p key={p.id}><strong>{p.role}</strong> — {person?.display_name||(p.show_vacancy?'Vacant':'Unfilled, hidden on public roster')}<br/><span className="admin-muted">{[p.representation,p.grade_label,p.classroom_label,p.teacher_label,a?.term_end?'Term ends '+formatCouncilMonth(a.term_end):''].filter(Boolean).join(' · ')}</span></p>;})}</div>)}</section>
          <p className="admin-help">Staging replaces this clean session only. Review the roster, then use Save council drafts to write it. Publishing remains a separate action.</p>
          {error&&<p role="alert" className="admin-error">{error}</p>}
          <Button disabled={c.busy||!c.enabled||c.dirty||c.revision!==preview.expectedRevision} onClick={()=>{if(c.stageImport(text)){setError('');clear();}else setError('The roster was not staged. Check the council error message; the loaded workspace may have changed.');}}>Stage as unsaved council drafts</Button>
        </>}
        <Button variant="outline" onClick={clear}>Cancel — keep current session</Button>
      </div>
    </PreviewDialog>
  </div>;
}
