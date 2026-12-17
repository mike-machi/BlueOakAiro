import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog,DialogContent,DialogTitle,DialogDescription,DialogClose } from '../../components/ui/dialog';
import { useSectionControls } from '../data/SectionEditorProvider';
export default function SectionPublishControl({editing=false}:{editing?:boolean}) {
  const data=useSectionControls();
  const [confirm,setConfirm]=useState(false);
  if(!data?.sectionMode)return null;
  const label=data.section==='staff'?'Faculty & Staff':'News & Announcements';
  const locked=editing||data.sectionBusy;
  return <section className="admin-panel admin-stack" aria-label={`${label} live updates`} aria-busy={data.sectionBusy}>
    <div className="admin-row admin-between admin-wrap"><h2>{label} · MySQL</h2><span className="admin-badge">{data.sectionRevision===null?'Loading section':`Revision ${data.sectionRevision}`}</span></div>
    <p className="admin-help">Save &amp; Update saves your selected changes and updates the public website in one action. Archive, restore, pin and ordering actions also update the website immediately. Unrelated private edits, other sections, Council and meeting documents are not published.</p>
    <div className="admin-row admin-wrap">
      <Button variant="outline" disabled={locked} onClick={()=>data.sectionDirty?setConfirm(true):void data.reloadSection()}>Reload section</Button>
      {data.sectionRevision===0 && <Button disabled={locked||!data.sectionReady||data.sectionUncertain||!data.sectionPublicEnabled} onClick={()=>void data.saveSection()}>Save &amp; Update initial content</Button>}
      <Button variant="ghost" onClick={data.backupSection} disabled={data.sectionBusy}>Download section backup</Button>
    </div>
    {data.sectionBusy&&<div role="status" aria-label="Loading or updating section"><div className="admin-loading"/><span className="sr-only">Loading or updating section</span></div>}
    <p className="admin-help">{editing?'Finish or cancel the open form before reloading. Save & Update makes that edit public.':data.sectionRevision===0?'Review all initial bundled content before the first Save & Update; that action makes the starting section public.':'There is no separate Publish step or additional workspace save.'} {!data.sectionPublicEnabled&&'Public delivery is disabled. Save & Update is locked; no settings are changed automatically.'}</p>
    {data.sectionError&&<p role="alert" className="admin-error">{data.sectionError}</p>}
    {data.sectionUncertain&&<p className="admin-help">Your edit is kept. Do not retry blindly. Download a section backup, cancel the form, reload, and check the saved and public content before trying again.</p>}
    {data.sectionMessage&&<p role="status" className="admin-help">{data.sectionMessage}</p>}
    <Dialog open={confirm} onOpenChange={setConfirm}><DialogContent><DialogTitle>Reload and replace unsaved changes?</DialogTitle><DialogDescription>Download a section backup first if you need these unsaved changes. Reloading does not change saved or public content.</DialogDescription><div className="admin-row admin-wrap"><Button variant="outline" onClick={data.backupSection}>Download section backup</Button><DialogClose asChild><Button variant="ghost" disabled={data.sectionBusy}>Cancel</Button></DialogClose><Button disabled={locked} onClick={async()=>{if(await data.reloadSection())setConfirm(false);}}>Reload section</Button></div></DialogContent></Dialog>
  </section>;
}
