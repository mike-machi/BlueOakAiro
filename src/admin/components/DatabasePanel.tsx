import { useState } from "react";
import { Database, LockKeyhole, RefreshCw, ExternalLink } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Label } from "../../components/ui/label";
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from "../../components/ui/dialog";
import { usePreview } from "../data/PreviewProvider";
import { safeContentUrl } from "../data/validation";

export default function DatabasePanel() {
  const data = usePreview();
  const [confirm, setConfirm] = useState<"load" | "publish" | null>(null);
  const [filter, setFilter] = useState("");
  const unlocked = Boolean(data.databaseStatus?.authentication_configured);
  const loaded = data.databaseRevision !== null;
  const isolated = !data.databaseStatus || Boolean(data.databaseStatus.staff_content_enabled || data.databaseStatus.announcements_content_enabled || data.databaseStatus.council_membership_enabled);
  const pending = data.meetings.filter(m => m.status !== "archived").flatMap(m => m.documents.filter(d => d.status !== "archived" && d.verification_state !== "reviewed_existing_link").map(d => ({...d, meeting:m})));
  const shown = pending.filter(d => `${d.title} ${d.meeting.date} ${d.url}`.toLowerCase().includes(filter.toLowerCase())).slice(0, 12);
  return <section className="admin-panel admin-stack" aria-labelledby="database-heading" aria-busy={data.databaseBusy}>
    <div className="admin-row admin-between admin-wrap"><h2 id="database-heading" className="admin-row"><Database size={20} /> Legacy workspace · migration tools</h2><span className="admin-badge">{unlocked ? "Authentication adapter present" : "Private access locked"}</span></div>
    <p className="admin-muted">Legacy whole-site source: <strong>{data.databaseStatus?.source || 'checking API status'}</strong>. {loaded?`Legacy database draft revision ${data.databaseRevision} is loaded.`:'No legacy MySQL workspace is loaded here.'} This does not describe the isolated Staff, Announcements or Council editors.</p>
    {isolated&&<p className="admin-banner">Whole-workspace save and publish are disabled while independently managed sections are enabled or their status is unknown. Use the section editors. These legacy tools remain for read-only review and future Agendas & Minutes migration planning.</p>}
    {!unlocked && <p className="admin-help"><LockKeyhole size={15} className="inline mr-1" />Authentication is a separate decision. These actions stay locked until a real server-side sign-in and permission adapter is implemented. Database credentials alone cannot unlock them.</p>}
    <p className="admin-help">These are legacy whole-workspace recovery tools, not the Staff or Announcements workflow. In those section editors, Save & Update and record actions change the public website immediately. The disabled legacy controls below must not be used to publish isolated sections.</p>
    <div className="admin-row admin-wrap">
      <Button variant="outline" size="sm" onClick={() => void data.checkDatabaseStatus()} disabled={data.databaseBusy}><RefreshCw size={15} /> Check API status</Button>
      <Button variant="outline" size="sm" onClick={() => setConfirm("load")} disabled={!unlocked || data.databaseBusy}>Load database drafts</Button>
      <Button variant="outline" size="sm" onClick={() => void data.saveDatabase()} disabled={isolated || !unlocked || !loaded || !data.dirty || data.databaseBusy}>Save database drafts</Button>
      <Button size="sm" onClick={() => setConfirm("publish")} disabled={isolated || !unlocked || !loaded || data.dirty || data.databaseBusy}>Publish saved workspace</Button>
    </div>
    <p className="admin-help">Check API status does not test MySQL connectivity. Loading authorized drafts will test the database later. A timeout may leave a write outcome uncertain; back up local work and reload before retrying.</p>
    {data.databaseBusy && <div role="status"><div className="admin-loading" /><p className="admin-help">Waiting for the content service…</p></div>}
    {data.databaseError && <p role="alert" className="admin-error">{data.databaseError}</p>}
    {data.databaseMessage && <p role="status" className="admin-help">{data.databaseMessage}</p>}
    {loaded && <div className="admin-stack">
      <h3>Existing document-link review · {pending.length} pending</h3>
      <p className="admin-help">Open each existing link, confirm the correct public document is available, then record your review. This is a human review of an existing link—not an upload, file-content scan, or guarantee of future availability. Missing documents must be repaired or archived in the draft. Save changes first.</p>
      <Label htmlFor="document-review-filter">Find a document by date, title, or URL</Label>
      <Input id="document-review-filter" value={filter} onChange={event => setFilter(event.target.value)} placeholder="Search pending link reviews" />
      {shown.map(d => <div className="admin-document admin-stack" key={d.id}>
        <strong>{d.meeting.date} · {d.title}{d.part ? ` · Part ${d.part}` : ""}</strong>
        <p className="admin-help break-all">{d.url || "No hosted URL: selected-file metadata only"}</p>
        <div className="admin-row admin-wrap">
          {d.url && safeContentUrl(d.url) && <Button asChild variant="outline" size="sm"><a href={d.url} target="_blank" rel="noopener noreferrer"><ExternalLink size={14} /> Open existing link</a></Button>}
          <Button variant="outline" size="sm" disabled={!unlocked || data.dirty || data.databaseBusy || !d.url || d.upload_state !== "existing_link"} onClick={() => void data.reviewDatabaseLink(d.id, d.url)}>I reviewed this existing link</Button>
        </div>
      </div>)}
      {!pending.length && <p className="admin-help">No active attachments are awaiting existing-link review.</p>}
      {!!pending.length && !shown.length && <p className="admin-help">No pending documents match. Clear the filter to review another document.</p>}
      {pending.length > 12 && <p className="admin-help">Showing up to 12 matching documents. Use the filter to find a specific meeting.</p>}
    </div>}
    <Dialog open={confirm !== null} onOpenChange={open => { if (!open) setConfirm(null); }}><DialogContent>
      <DialogTitle>{confirm === "load" ? "Replace this session with database drafts?" : "Publish the entire saved workspace?"}</DialogTitle>
      <DialogDescription>{confirm === "load" ? "This replaces the current in-memory preview. Download a preview backup first if you need this work. Original browser drafts are never erased. Nothing is published by loading." : "All active saved staff, announcements, and meetings will become the published database snapshot. Archived content will be omitted. Every active document link must pass its review gate. In bundled mode the public website stays unchanged until an explicit source cutover."}</DialogDescription>
      <div className="admin-row admin-wrap"><Button variant="outline" onClick={data.exportPreview}>Download preview backup</Button><DialogClose asChild><Button variant="ghost">Cancel</Button></DialogClose><Button disabled={data.databaseBusy || (confirm === 'publish' && isolated)} onClick={async () => { if(confirm === 'publish' && isolated)return; const ok = confirm === "load" ? await data.loadDatabase() : await data.publishDatabase(); if (ok) setConfirm(null); }}>{confirm === "load" ? "Load database drafts" : "Publish saved workspace"}</Button></div>
    </DialogContent></Dialog>
  </section>;
}
