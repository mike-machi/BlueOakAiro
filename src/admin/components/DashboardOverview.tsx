import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Users, ContactRound, Megaphone, FileText, ArrowRight, RefreshCw } from 'lucide-react';
import { Button } from '../../components/ui/button';
import { readContentStatus } from '../../lib/content-api';
import { usePreview } from '../data/PreviewProvider';
import { useCouncil } from '../data/CouncilProvider';
import { useMeetingsControls } from '../data/MeetingsEditorProvider';
import { loadingOverview, readOverviewArea, type ManagedArea, type OverviewState } from '../data/overview-data';
const areas = [
  { key: 'council' as const, to: '/admin/councils', title: 'Council Membership', description: 'Manage members and roles for the Charter Council, Finance Committee, and Parent Council.', icon: ContactRound, label: 'active roles' },
  { key: 'staff' as const, to: '/admin/staff', title: 'Faculty & Staff', description: 'Update profiles, photos, categories and the school directory.', icon: Users, label: 'active people' },
  { key: 'announcements' as const, to: '/admin/announcements', title: 'News & Announcements', description: 'Create school updates and choose which announcements to feature.', icon: Megaphone, label: 'active announcements' },
];
export default function DashboardOverview() {
  const data = {...usePreview(), sandboxMode:false, sandboxRevision:0}, council = useCouncil(), location = useLocation();
  const meetings = useMeetingsControls();
  const [states, setStates] = useState<Record<ManagedArea, OverviewState>>(loadingOverview);
  const [checking, setChecking] = useState(true), [checkedAt, setCheckedAt] = useState('');
  const [attempt, setAttempt] = useState(0);
  const generation = useRef(0);
  useEffect(() => {
    if(data.sandboxMode){setChecking(false);return;}
    const id = ++generation.current;
    let running = false;
    const refresh = async () => {
      if(running || document.visibilityState === 'hidden')return;
      running = true;setChecking(true);setStates(loadingOverview());setCheckedAt('');
      try {
        const status = await readContentStatus();
        await Promise.all(areas.map(async area => {
          let next: OverviewState;
          try { next = await readOverviewArea(area.key, status); }
          catch(e){next = { state: 'error', error: e instanceof Error ? e.message : 'Saved data could not be loaded.' };}
          if(id === generation.current)setStates(old => ({...old, [area.key]: next}));
        }));
        if(id === generation.current)setCheckedAt(new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}));
      } catch(e) {
        if(id === generation.current){
          const error = e instanceof Error ? e.message : 'The content service is unavailable.';
          setStates({council:{state:'error',error},staff:{state:'error',error},announcements:{state:'error',error}});
        }
      } finally {running = false;if(id === generation.current)setChecking(false);}
    };
    void refresh();
    const onFocus = () => {void refresh();};
    window.addEventListener('focus', onFocus);document.addEventListener('visibilitychange', onFocus);
    return () => {generation.current++;window.removeEventListener('focus',onFocus);document.removeEventListener('visibilitychange',onFocus);};
  }, [location.key, attempt, data.sandboxMode]);
  const browserStates: Record<ManagedArea, OverviewState> = {
    council: council.busy || council.revision === null ? {state:'loading'} : council.error ? {state:'error',error:council.error} : {state:'ready',source:'browser',count:council.data.positions.filter(p=>p.status!=='archived').length,revision:council.revision},
    staff: {state:'ready',source:'browser',count:data.staff.filter(p=>p.status!=='archived').length,revision:data.sandboxRevision},
    announcements: {state:'ready',source:'browser',count:data.announcements.filter(p=>p.status!=='archived').length,revision:data.sandboxRevision},
  };
  return <section className="admin-page" aria-labelledby="dashboard-heading">
    <header className="admin-page-header"><div><p className="admin-eyebrow">Blue Oak Charter School</p><h1 id="dashboard-heading">Website overview</h1><p className="admin-muted">Saved draft counts, section sources and public-delivery settings.</p></div>
      {!data.sandboxMode && <Button variant="outline" disabled={checking} onClick={()=>setAttempt(n=>n+1)}><RefreshCw size={16}/>{checking?'Checking saved data…':'Refresh status'}</Button>}
    </header>
    <p className="admin-help" role="status">{data.sandboxMode?'Browser demonstration — these cards do not represent the GoDaddy database.':checking?'Reading current section data…':checkedAt?`Checked at ${checkedAt}. Refreshed whenever you return to Overview or this tab.`:'Status unavailable. Retry to check the saved sections.'}</p>
    <div className="admin-grid admin-dashboard-grid" aria-label="Website content areas">
      {areas.map(area => {
        const state = data.sandboxMode ? browserStates[area.key] : states[area.key];
        return <Link key={area.key} to={area.to} className="admin-panel admin-card-link" aria-busy={state.state==='loading'}>
          <div className="admin-row admin-between"><area.icon size={24}/><span className="admin-badge">{state.state==='ready'?(state.source==='mysql'?'MySQL':'Browser workspace'):state.state==='loading'?'Checking source':state.state==='disabled'?'Editing disabled':'Unavailable'}</span></div>
          <h2>{area.title}</h2><p className="admin-muted">{area.description}</p>
          {state.state==='loading'?<div role="status" aria-label={`Loading ${area.title}`}><div className="admin-loading"/><span className="sr-only">Reading saved data</span></div>
            :state.state==='error'?<p className="admin-error" role="alert">{state.error} Open this section or refresh status to retry.</p>
            :state.state==='disabled'?<p className="admin-help">Private MySQL editing is not enabled on this host. No database count is shown.</p>
            :<><div className="admin-card-footer"><div><strong className="admin-stat">{state.count}</strong><span className="admin-muted"> {area.label}</span></div><span className="admin-badge admin-badge-muted">Revision {state.revision}</span></div><p className="admin-help">{state.revision===0?'Not initialized. Review the bundled starting content in this section.':state.count===0?'No active saved records. Open this section to add one.':'Saved draft records; archived records excluded.'}</p></>}
          {!data.sandboxMode && state.state==='ready' && <p className="admin-help">{state.publicEnabled===true?'Public delivery enabled':state.publicEnabled===false?'Public delivery disabled':'Public delivery status unavailable'} · configuration</p>}
          <span className="admin-inline-link">Open section <ArrowRight size={14}/></span>
        </Link>;
      })}
      <Link to="/admin/meetings" className="admin-panel admin-card-link" aria-busy={meetings?.meetingsRevision === null}>
          <div className="admin-row admin-between"><FileText size={24}/><span className="admin-badge">{meetings?.meetingsMode ? 'MySQL' : 'Browser workspace'}</span></div>
          <h2>Agendas &amp; Minutes</h2>
          <p className="admin-muted">Manage committee meetings, document links, and archived school year records.</p>
          {!meetings || meetings.meetingsRevision === null
            ? <div role="status" aria-label="Loading Agendas &amp; Minutes"><div className="admin-loading"/><span className="sr-only">Reading saved data</span></div>
            : <><div className="admin-card-footer"><div><strong className="admin-stat">{meetings.meetings.filter(m => m.status !== 'archived').length}</strong><span className="admin-muted"> active meetings</span></div><span className="admin-badge admin-badge-muted">Revision {meetings.meetingsRevision}</span></div>
              <p className="admin-help">{meetings.meetingsRevision === 0 ? 'Not initialized. Open this section and click Save & Update initial content.' : meetings.meetings.filter(m => m.status !== 'archived').length === 0 ? 'No active meetings. Open this section to add one.' : 'Active meetings shown; archived excluded.'}</p>
              <p className="admin-help">{meetings.meetingsPublicEnabled ? 'Public delivery enabled' : 'Public delivery disabled'} · configuration</p>
            </>}
          <span className="admin-inline-link">Open meetings <ArrowRight size={14}/></span>
        </Link>
    </div>
    <aside className="admin-dashboard-tip" aria-label="Saving and publishing"><strong>Save &amp; Update. One action.</strong><p className="admin-muted">In MySQL mode, Staff and Announcements save selected changes and update the public website together. Archive, restore, pin and ordering actions take effect immediately. No separate Publish or workspace-save step is needed. Council Membership retains its existing controls.</p><Link to="/admin/setup" className="admin-inline-link">Backups, recovery & meeting migration <ArrowRight size={14}/></Link></aside>
  </section>;
}
