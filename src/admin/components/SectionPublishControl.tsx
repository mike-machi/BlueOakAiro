import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog,DialogContent,DialogTitle,DialogDescription,DialogClose } from '../../components/ui/dialog';
import { useSectionControls } from '../data/SectionEditorProvider';
export default function SectionPublishControl({editing=false}:{editing?:boolean}) {
  const data=useSectionControls();
  const [confirm,setConfirm]=useState<'reload'|'publish'|null>(null);
  if(!data?.sectionMode)return null;
  const label=data.section==='staff'?'Faculty & Staff':'News & Announcements';
  const locked=editing||data.sectionBusy;
  return <section className="admin-panel admin-stack" aria-label={`${label} publishing`} aria-busy={data.sectionBusy}>
    <div className="admin-row admin-between admin-wrap"><h2>{label} · MySQL</h2><span className="admin-badge">{data.sectionRevision===null?'Loading saved drafts':`Revision ${data.sectionRevision}`}</span></div>
    <p className="admin-help">Save changes privately, then publish this section when ready. Other sections, councils and meeting documents are not published by this action.</p>
    <div className="admin-row admin-wrap">
      <Button variant="outline" disabled={locked} onClick={()=>data.sectionDirty?setConfirm('reload'):void data.reloadSection()}>Reload drafts</Button>
      <Button variant="outline" disabled={locked||!data.sectionReady||!data.sectionDirty||data.sectionUncertain} onClick={()=>void data.saveSection()}>Save drafts</Button>
      <Button disabled={locked||!data.sectionReady||data.sectionDirty||!data.sectionRevision||data.sectionUncertain} onClick={()=>setConfirm('publish')}>Publish {label}</Button>
      <Button variant="ghost" onClick={data.backupSection} disabled={data.sectionBusy}>Download section backup</Button>
    </div>
    {data.sectionBusy&&<div role="status" aria-label="Loading or saving section"><div className="admin-loading"/><span className="sr-only">Loading or saving section</span></div>}
    <p className="admin-help">{editing?'Finish or cancel the open form before saving, reloading or publishing.':data.sectionDirty?'Unsaved changes — save drafts before publishing.':'Saved drafts stay private until published.'} {!data.sectionPublicEnabled&&'Public delivery is not enabled; publishing will not yet change the public page.'}</p>
    {data.sectionError&&<p role="alert" className="admin-error">{data.sectionError}</p>}
    {data.sectionUncertain&&<p className="admin-help">Do not retry the write blindly. Download a section backup, reload, and check whether the change was saved.</p>}
    {data.sectionMessage&&<p role="status" className="admin-help">{data.sectionMessage}</p>}
    <Dialog open={confirm!==null} onOpenChange={open=>{if(!open)setConfirm(null);}}><DialogContent><DialogTitle>{confirm==='reload'?'Reload and replace unsaved changes?':`Publish ${label}?`}</DialogTitle><DialogDescription>{confirm==='reload'?'Download a section backup first if you need these unsaved changes. Reloading does not change saved or public content.':`All saved, non-archived ${label} records will become this section’s published snapshot. Archived records will be removed publicly. No other section will be published.`}</DialogDescription><div className="admin-row admin-wrap"><Button variant="outline" onClick={data.backupSection}>Download section backup</Button><DialogClose asChild><Button variant="ghost" disabled={data.sectionBusy}>Cancel</Button></DialogClose><Button disabled={locked} onClick={async()=>{if(await (confirm==='reload'?data.reloadSection():data.publishSection()))setConfirm(null);}}>{confirm==='reload'?'Reload drafts':'Confirm publish'}</Button></div></DialogContent></Dialog>
  </section>;
}
