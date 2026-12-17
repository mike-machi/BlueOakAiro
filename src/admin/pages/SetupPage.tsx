import { Link } from 'react-router-dom';
import { ArrowLeft, Download } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { usePreview } from '../data/PreviewProvider';
import { downloadBlob } from '../../lib/download';
import DatabasePanel from '../components/DatabasePanel';
import SavedSectionBackups from '../components/SavedSectionBackups';
import { useEffect } from 'react';

export default function SetupPage() {
  const data = {...usePreview(), sandboxMode:false};
  useEffect(()=>{if(!data.sandboxMode)void data.checkDatabaseStatus();},[]);
  return <section className="admin-page" aria-labelledby="setup-heading">
    <header className="admin-page-header">
      <div>
        <p className="admin-eyebrow">Recovery & future migration</p>
        <h1 id="setup-heading">Setup & backups</h1>
        <p className="admin-muted">Section draft exports, preserved browser data and preparation for the future Agendas & Minutes migration. Everyday editing happens in each section.</p>
      </div>
      <Button asChild variant="outline"><Link to="/admin"><ArrowLeft size={16} aria-hidden="true" />Back to dashboard</Link></Button>
    </header>
    {!data.sandboxMode && <SavedSectionBackups />}
    <section className="admin-panel admin-stack" aria-labelledby="backup-heading">
      <h2 id="backup-heading">{data.sandboxMode?'Browser migration backup':'Legacy workspace copy'}</h2>
      <p>{data.sandboxMode?'Saved sandbox work stays in this browser. Save drafts and use Download migration backup in the header before clearing browser data or changing devices.':'This export contains only the currently loaded legacy workspace and preserved browser recovery data. It is not the current isolated Staff, Announcements or Council database snapshot. Use the section downloads above for saved MySQL drafts.'}</p>
      {!data.sandboxMode&&<Button variant="outline" onClick={data.exportPreview}><Download size={16}/>Download legacy workspace copy</Button>}
      <p className="admin-help">Photo and document references are included; actual files must be backed up separately. Keep downloaded files outside this browser. No download changes the database or publishes content.</p>
    </section>
    {data.sandboxMode && <section className="admin-panel admin-stack" aria-labelledby="migration-heading">
      <h2 id="migration-heading">From sandbox to GoDaddy</h2>
      <ol className="admin-setup-steps">
        <li>Save your content and council drafts, then download a migration backup.</li>
        <li>Run the project’s offline preparation script to validate that backup and create separate content and council import files plus a review manifest.</li>
        <li>Back up the target MySQL database. Import into empty draft workspaces, review the result, and publish only after production checks.</li>
      </ol>
      <p className="admin-help">Import does not publish, connect GoDaddy, or restore the browser automatically. Commands and the cutover checklist are in <code>docs/SANDBOX_MIGRATION.md</code>. Sandbox Staff and Announcements publish separately. On the managed host, enabled MySQL sections use their own private drafts and publication controls. The legacy whole-workspace publisher remains separate; do not use it as a shortcut.</p>
    </section>}
    <div className="admin-grid-two">
      <section className="admin-panel admin-stack">
        <h2>Everyday editing</h2>
        <ul className="admin-setup-steps">
          <li>Open Faculty & Staff, Announcements or Council Membership directly</li>
          <li>{data.sandboxMode?'This development sandbox uses browser storage, not the GoDaddy database':'Enabled MySQL sections keep private drafts separate from published content'}</li>
          <li>Staff and Announcements save completed edits directly in MySQL mode</li>
          <li>Publish only the section you have reviewed</li>
        </ul>
      </section>
      <section className="admin-panel admin-stack">
        <h2>Future Agendas & Minutes migration</h2>
        <ul className="admin-setup-steps">
          <li>Take a restorable database backup before migration</li>
          <li>Inventory meeting dates, councils and every document part</li>
          <li>Review existing hosted PDF links and preserve original files</li>
          <li>Design and verify an isolated meetings save/publish workflow before cutover</li>
        </ul>
        <p className="admin-help">This page remains available for that work. It does not run migrations or change public-delivery settings. The legacy workspace tools below are not a shortcut for publishing the independently managed sections.</p>
      </section>
    </div>
    {!data.sandboxMode && <DatabasePanel />}
    <section className="admin-panel admin-stack" aria-labelledby="recovery-heading">
      <h2 id="recovery-heading">Browser draft recovery</h2>
      <p className="admin-muted">Older browser drafts are preserved, not overwritten or removed. Valid records are loaded as previews; original downloads below also retain data that could not be read.</p>
      {data.warnings.map((warning, i) => <p className="admin-error" role="alert" key={i}>{warning}</p>)}
      {data.recovery.length ? data.recovery.map(item => <div className="admin-row admin-between admin-document" key={item.key}>
        <div><strong>{item.key}</strong><p className="admin-help">{item.message}</p></div>
        <Button variant="outline" size="sm" onClick={() => downloadBlob(new Blob([item.raw], {type:'application/json'}), `${item.key}-original.json`)}><Download size={15} aria-hidden="true" />Download original</Button>
      </div>) : <p className="admin-help">No older browser drafts need recovery.</p>}
    </section>
    <section className="admin-panel admin-stack" aria-labelledby="uploads-heading">
      <h2 id="uploads-heading">Document uploads</h2>
      <p className="admin-muted">The meeting editor can organize PDFs and preview their placement. Selecting a file reads only its name, type, and size; it does not upload or save the file, or include its contents in a backup.</p>
      <p className="admin-help">The proposed 50 MB limit is for workflow review, not a verified hosting capability. File storage, resumable transfers, private drafts, and GoDaddy compatibility still require validation.</p>
    </section>
  </section>;
}
