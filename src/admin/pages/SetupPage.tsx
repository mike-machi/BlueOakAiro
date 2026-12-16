import {useState} from 'react';
import {Link} from 'react-router-dom';
import {Download,RefreshCw,LockKeyhole} from 'lucide-react';
import {Button} from '../../components/ui/button';
import {usePreview} from '../data/PreviewProvider';
import {useCouncil} from '../data/CouncilProvider';
import {downloadBlob} from '../../lib/download';
import DatabasePanel from '../components/DatabasePanel';
export default function SetupPage(){
  const content=usePreview(),council=useCouncil();const [error,setError]=useState('');
  const busy=content.databaseBusy||council.busy||content.editorPending||council.editorPending;
  const backup=()=>{try{
    if(busy)throw new Error('Finish or cancel open editors and wait for pending actions before backing up the combined session.');
    const payload={schema_version:2,scope:'admin-session-backup',exported_at:new Date().toISOString(),content:{loaded:content.databaseRevision!==null,dirty:content.dirty,snapshot:content.getPreviewSnapshot()},council:{loaded:council.revision!==null,dirty:council.dirty,revision:council.revision,data:structuredClone(council.data)},warnings:['Session backup only, not a full database backup. Photo bytes, credentials, accounts, sessions and audit logs are not included.','Bundled content is identified as not database-loaded. Unloaded councils contain no assumed roster.','Unfinished editor fields are not included. This download is not an import or publication command.']};
    downloadBlob(new Blob([JSON.stringify(payload,null,2)],{type:'application/json'}),'blue-oak-admin-session-backup.json');setError('');
  }catch(e){setError(e instanceof Error?e.message:'Backup preparation failed. No stored data was changed.');}};
  return <section className="admin-page" aria-labelledby="setup-heading">
    <header className="admin-page-header"><div><p className="admin-eyebrow">Service status & recovery</p><h1 id="setup-heading">Setup & backups</h1><p className="admin-muted">Inspect availability and download session backups. This page does not install, migrate, import, activate or provision anything.</p></div><Button variant="outline" disabled={busy} onClick={()=>void content.checkDatabaseStatus()}><RefreshCw size={16}/>Refresh status</Button></header>
    {content.databaseError&&<p className="admin-error" role="alert">{content.databaseError}</p>}
    <section className="admin-panel admin-stack"><h2 className="admin-row"><LockKeyhole size={20}/>Feature availability</h2>
      {!content.databaseStatus?<><div className="admin-loading"/><p role="status">Status unavailable or still loading. No feature is assumed enabled.</p></>:<dl className="admin-stack">
        <div><dt>Public content source</dt><dd>{content.databaseStatus.source}</dd></div>
        <div><dt>Existing authentication adapter</dt><dd>{content.databaseStatus.authentication_configured?'Present — existing sign-in retained':'Private content access locked'}</dd></div>
        <div><dt>Council membership</dt><dd>{content.databaseStatus.council_membership_enabled===true?'Enabled by hosting configuration':'Disabled — no council records requested automatically'}</dd></div>
        <div><dt>Photo uploads</dt><dd>{content.databaseStatus.photo_uploads_enabled===true?'Enabled by hosting configuration':'Disabled — no photo uploads permitted'}</dd></div>
      </dl>}
      <p className="admin-help">Status is not a database connection, schema, storage-capacity or backup verification. Keep both feature flags absent or false during this transfer. Database activation and public roster integration require separate review.</p>
    </section>
    <DatabasePanel/>
    <section className="admin-panel admin-stack"><h2>Back up the current session</h2><p className="admin-muted">Exports the content workspace and explicitly loaded council drafts, including edits already applied to either workspace. Finish or cancel any open form first. This is a review/recovery file, not a full database backup or a restore tool.</p><p className="admin-help">Photo references are included; image bytes are not. No credentials, administrator accounts, sessions or audit logs are exported. Keep this file private.</p><Button className="self-start" variant="outline" disabled={busy} onClick={backup}><Download size={16}/>Download combined session backup</Button>{error&&<p className="admin-error" role="alert">{error}</p>}</section>
    <section className="admin-panel admin-stack"><h2>Council drafts</h2><p className="admin-muted">Council saving/publication is independent of the staff, announcements and meetings workspace. No council roster is seeded or loaded automatically.</p><Button asChild variant="outline" className="self-start"><Link to="/admin/councils">Open Council Membership</Link></Button></section>
  </section>;
}
