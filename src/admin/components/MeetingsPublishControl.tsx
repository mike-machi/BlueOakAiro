import { useState } from 'react';
import { Button } from '../../components/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogDescription, DialogClose } from '../../components/ui/dialog';
import { useMeetingsControls } from '../data/MeetingsEditorProvider';
export default function MeetingsPublishControl({ editing = false }: { editing?: boolean }) {
  const data = useMeetingsControls();
  const [confirm, setConfirm] = useState(false);
  if (!data?.meetingsMode) return null;
  const locked = editing || data.meetingsBusy;
  return (
    <section className="admin-panel admin-stack" aria-label="Agendas &amp; Minutes live updates" aria-busy={data.meetingsBusy}>
      <div className="admin-row admin-between admin-wrap">
        <h2>Agendas &amp; Minutes · MySQL</h2>
        <span className="admin-badge">{data.meetingsRevision === null ? 'Loading section' : `Revision ${data.meetingsRevision}`}</span>
      </div>
      <p className="admin-help">Save &amp; Update saves your selected changes and updates the public website in one action. Unrelated private edits, other sections, Council and staff records are not published.</p>
      <div className="admin-row admin-wrap">
        <Button variant="outline" disabled={locked} onClick={() => data.meetingsDirty ? setConfirm(true) : void data.reloadMeetings()}>Reload section</Button>
        {data.meetingsRevision === 0 && <Button disabled={locked || !data.meetingsReady || data.meetingsUncertain || !data.meetingsPublicEnabled} onClick={() => void data.commitMeetings('meetings', data.meetings)}>Save &amp; Update initial content</Button>}
        <Button variant="ghost" onClick={data.backupMeetings} disabled={data.meetingsBusy}>Download section backup</Button>
      </div>
      {data.meetingsBusy && <div role="status" aria-label="Loading or updating section"><div className="admin-loading" /><span className="sr-only">Loading or updating section</span></div>}
      <p className="admin-help">
        {editing ? 'Finish or cancel the open form before reloading. Save & Update makes that edit public.' : data.meetingsRevision === 0 ? 'Review all initial bundled content before the first Save & Update; that action makes the starting section public.' : 'There is no separate Publish step or additional workspace save.'}
        {!data.meetingsPublicEnabled && ' Public delivery is disabled. Save & Update is locked; no settings are changed automatically.'}
      </p>
      {data.meetingsError && <p role="alert" className="admin-error">{data.meetingsError}</p>}
      {data.meetingsUncertain && <p className="admin-help">Your edit is kept. Do not retry blindly. Download a section backup, cancel the form, reload, and check the saved and public content before trying again.</p>}
      {data.meetingsMessage && <p role="status" className="admin-help">{data.meetingsMessage}</p>}
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent>
          <DialogTitle>Reload and replace unsaved changes?</DialogTitle>
          <DialogDescription>Download a section backup first if you need these unsaved changes. Reloading does not change saved or public content.</DialogDescription>
          <div className="admin-row admin-wrap">
            <Button variant="outline" onClick={data.backupMeetings}>Download section backup</Button>
            <DialogClose asChild><Button variant="ghost" disabled={data.meetingsBusy}>Cancel</Button></DialogClose>
            <Button disabled={locked} onClick={async () => { if (await data.reloadMeetings()) setConfirm(false); }}>Reload section</Button>
          </div>
        </DialogContent>
      </Dialog>
    </section>
  );
}
