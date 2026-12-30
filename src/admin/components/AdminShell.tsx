import { Component, Suspense, useState, useEffect, type ReactNode } from "react";
import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import {
  Users,
  Megaphone,
  FileText,
  LayoutDashboard,
  Settings,
  ExternalLink,
  Download,
  Moon,
  Sun,
  Unplug,
  LogOut,
  CheckCircle2,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { PreviewProvider, usePreview } from "../data/PreviewProvider";
import { getSession, logout } from "../../lib/content-api";
import { CouncilProvider, useCouncil } from "../data/CouncilProvider";
import { MeetingsEditorProvider, useMeetingsControls } from "../data/MeetingsEditorProvider";
import "../admin.css";
const navigation = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/staff", label: "Faculty & Staff", icon: Users },
  {
    to: "/admin/announcements",
    label: "Announcements",
    icon: Megaphone,
  },
  { to: "/admin/meetings", label: "Agendas & Minutes", icon: FileText },
  { to: "/admin/councils", label: "Council Membership", icon: Users },
  { to: "/admin/setup", label: "Setup & backups", icon: Settings },
];
class AdminBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? (
      <div className="admin-page">
        <div className="admin-error" role="alert">
          <h2>This preview could not be displayed</h2>
          <p>
            Original browser drafts have not been changed. Reload to recover the
            bundled content and preserved drafts. Unsaved session-only changes
            may be lost.
          </p>
          <Button variant="outline" onClick={() => window.location.reload()}>
            Reload preview
          </Button>
        </div>
      </div>
    ) : (
      this.props.children
    );
  }
}
function Shell() {
  const { dirty, editorPending, warnings, recovery, databaseBusy } = usePreview();
  const council = useCouncil();
  const meetings = useMeetingsControls();
  const unsaved = dirty || council.dirty || editorPending || council.editorPending || (meetings?.meetingsDirty ?? false);
  const [dark, setDark] = useState(false);
  const [sessionEmail, setSessionEmail] = useState<string | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [signingOut, setSigningOut] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    getSession().then((s) => {
      if (s.authenticated && s.email) { setSessionEmail(s.email);setIsOwner(s.user?.role==='owner'); }
    });
  }, []);

  async function handleSignOut() {
    if (signingOut || databaseBusy || council.busy) return;
    if (unsaved && !window.confirm("Sign out and discard unsaved content/council session edits and unfinished forms? Download backups first if needed.")) return;
    setSigningOut(true);
    await logout();
    navigate("/admin/login", { replace: true });
  }
  return (
    <div className="admin-shell" data-theme={dark ? "dark" : "light"} onClickCapture={event => {
      const link = (event.target as HTMLElement).closest?.("a");
      if (!link || link.target === "_blank") return;
      const next = new URL(link.href,window.location.href);
      if (next.pathname === window.location.pathname && next.origin === window.location.origin) return;
      const leavingAdmin = next.origin !== window.location.origin || !/^\/admin(?:\/|$)/.test(next.pathname);
      if ((editorPending || council.editorPending || (leavingAdmin && unsaved)) && !window.confirm("Leave this page? Unfinished form edits may be lost. Save your edit or download a backup first.")) { event.preventDefault(); event.stopPropagation(); }
    }}>
      <aside className="admin-sidebar">
        <div className="admin-brand">
          <Link to="/" className="admin-logo-link" aria-label="Blue Oak Charter School home"><img src="/images/blue-oak-logo.png" alt="Blue Oak Charter School" width="180" height="85" /></Link>
          <div>
            <strong>Blue Oak</strong>
            <small>Content administration</small>
          </div>
        </div>
        <nav className="admin-nav" aria-label="Administration">
          {[...navigation, ...(isOwner ? [{to:'/admin/administrators',label:'Administrators',icon:Users}] : []), {to:'/admin/my-password',label:'My password',icon:Settings}].map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => (isActive ? "active" : undefined)}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="admin-sidebar-bottom">
          {sessionEmail ? (
            <>
              <span className="admin-badge admin-badge--connected">
                <CheckCircle2 size={14} /> &nbsp; Signed in
              </span>
              <p className="admin-help" style={{ wordBreak: "break-all" }}>{sessionEmail}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={handleSignOut}
                disabled={signingOut}
                style={{ width: "100%" }}
              >
                <LogOut size={14} />
                {signingOut ? "Signing out…" : "Sign out"}
              </Button>
            </>
          ) : (
            <>
              <span className="admin-badge">
                <Unplug size={14} /> &nbsp; Services disconnected
              </span>
              <p className="admin-help">
                MySQL integration prepared. Authentication and file uploads remain locked.
              </p>
            </>
          )}
        </div>
      </aside>
      <main className="admin-main">
        <div className="admin-topbar">
          <div>
            <p className="admin-connection">
              {sessionEmail ? (
                <><CheckCircle2 size={15} /> Database session active</>
              ) : (
                <><Unplug size={15} /> Preview mode — changes are not published</>
              )}
            </p>
            <p className="admin-help">
              {unsaved ? "Unsaved workspace or form edits remain. Finish saving before leaving." : "Staff and Announcements use Save & Update to update the public website."}
            </p>
          </div>
          <div className="admin-inline-actions">
            {sessionEmail && <Button variant="outline" size="sm" className="admin-mobile-signout" onClick={handleSignOut} disabled={signingOut || databaseBusy || council.busy}><LogOut size={14}/>{signingOut ? "Signing out…" : "Sign out"}</Button>}
            <Button asChild variant="outline" size="sm"><Link to="/admin/setup"><Download size={15}/>Backups & recovery</Link></Button>
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setDark(!dark)}
              aria-label={dark ? "Use light theme" : "Use dark theme"}
              aria-pressed={dark}
            >
              {dark ? <Sun size={18} /> : <Moon size={18} />}
            </Button>
            <Button asChild variant="ghost" size="sm">
              <Link to="/" target="_blank" rel="noopener noreferrer">
                <ExternalLink size={15} />
                Public site
              </Link>
            </Button>
          </div>
        </div>
        <div className="admin-shell-notice">
          <p>
            <strong>Protected administration.</strong> Existing server sign-in and permissions are retained. Staff and Announcements use Save & Update to save selected changes and update the public website in one action. Council retains its existing workflow.
          </p>
          {(warnings.length > 0 || recovery.length > 0) && (
            <p>
              <Link className="admin-inline-link" to="/admin/setup">
                Review {recovery.length} preserved browser draft
                {recovery.length === 1 ? "" : "s"}
                {warnings.length
                  ? ` and ${warnings.length} recovery warning${warnings.length === 1 ? "" : "s"}`
                  : ""}{" "}
                in Setup & backups.
              </Link>
            </p>
          )}
        </div>
        <Suspense
          fallback={
            <div
              className="admin-page"
              role="status"
              aria-label="Loading admin content"
            >
              <div className="admin-loading" />
              <div className="admin-loading" />
              <span className="sr-only">Loading admin content</span>
            </div>
          }
        >
          <Outlet />
        </Suspense>
      </main>
    </div>
  );
}
export default function AdminShell() {
  return (
    <AdminBoundary>
      <PreviewProvider>
        <MeetingsEditorProvider>
          <CouncilProvider><Shell /></CouncilProvider>
        </MeetingsEditorProvider>
      </PreviewProvider>
    </AdminBoundary>
  );
}
