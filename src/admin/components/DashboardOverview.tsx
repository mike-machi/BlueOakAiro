import { Link } from "react-router-dom";
import {
  Users,
  Megaphone,
  FileText,
  ArrowRight,
  Download,
  Check,
  LockKeyhole,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { usePreview } from "../data/PreviewProvider";
import { downloadBlob } from "../../lib/download";
import DatabasePanel from "./DatabasePanel";
import { useCouncil } from "../data/CouncilProvider";
import { councilDraftCount } from "../data/council-workspace";
export default function DashboardOverview() {
  const data = usePreview();
  const council = useCouncil();
  const sections = [
    {
      to: "/admin/staff",
      title: "Faculty & Staff",
      description:
        "Directory entries, categories, display order, and card previews.",
      icon: Users,
      count: data.staff.filter((s) => s.status !== "archived").length,
      label: "active people",
      drafts: data.staff.filter((s) => s.status === "draft").length,
    },
    {
      to: "/admin/announcements",
      title: "Announcements",
      description:
        "School updates, posting dates, pinned items, and publication previews.",
      icon: Megaphone,
      count: data.announcements.filter((n) => n.status !== "archived").length,
      label: "active postings",
      drafts: data.announcements.filter((n) => n.status === "draft").length,
    },
    {
      to: "/admin/meetings",
      title: "Agendas & Minutes",
      description:
        "Council and committee meetings with multiple classified attachments.",
      icon: FileText,
      count: data.meetings.filter((m) => m.status !== "archived").length,
      label: "actual meetings",
      drafts: data.meetings.filter((m) => m.status === "draft").length,
    },
  ];
  return (
    <section className="admin-page" aria-labelledby="dashboard-heading">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Blue Oak / Content workspace</p>
          <h1 id="dashboard-heading">Admin overview</h1>
          <p className="admin-muted">
            Prepare content confidently. Connect and publish only when approved.
          </p>
        </div>
        <span className="admin-badge">{data.databaseRevision === null ? "Session preview · MySQL prepared" : `Database draft · Revision ${data.databaseRevision}`}</span>
      </header>
      <div className="admin-banner">
        <strong>{data.databaseRevision === null ? "Your changes stay in this session" : "Local edits need an explicit database save"}</strong>
        <p>
          Editor actions do not publish automatically. Use the MySQL panel below
          for authorized database saves and a separate, confirmed workspace publication.
          Until authentication is configured, this remains a disconnected preview.
          Download a preview backup before refreshing or leaving the portal.
        </p>
        <p className="admin-help">
          Backups are review and recovery files, not a publishing mechanism.
          Restore/import will be reviewed during migration.
        </p>
      </div>
      <div className="admin-grid">
        <Link to="/admin/councils" className="admin-panel admin-card-link"><div className="admin-row admin-between"><Users size={24}/><ArrowRight size={18}/></div><h2>Council Membership</h2><p className="admin-muted">Roles, members and membership history across all three councils.</p><strong className="admin-stat">{!council.enabled ? "Disabled" : council.revision === null ? "Not loaded" : councilDraftCount(council.data)}</strong><p className="admin-help">{council.revision === null ? "No council records assumed or requested" : "Unique members in the loaded session draft"}</p></Link>
        {sections.map((section) => (
          <Link
            key={section.to}
            to={section.to}
            className="admin-panel admin-card-link"
          >
            <div className="admin-row admin-between">
              <section.icon size={24} />
              <ArrowRight size={18} />
            </div>
            <h2>{section.title}</h2>
            <p className="admin-muted">{section.description}</p>
            <div>
              <strong className="admin-stat">{section.count}</strong>
              <p className="admin-help">
                {section.label} · {section.drafts} preview drafts
              </p>
            </div>
          </Link>
        ))}
      </div>
      <div className="admin-grid-two">
        <section className="admin-panel admin-stack">
          <h2>Prepared for integration</h2>
          {[
            "Shared content contracts and stable preview identifiers",
            "Temporary editing isolated from public content",
            "Draft, archived, and published-snapshot states",
            "Meetings separated from classified attachments",
          ].map((text) => (
            <p className="admin-row" key={text}>
              <Check size={16} aria-hidden="true" />
              {text}
            </p>
          ))}
        </section>
        <section className="admin-panel admin-stack">
          <h2>Intentionally not connected</h2>
          {[
            "GoDaddy MySQL deployment and live connection verification",
            "Council/photo schema and activation approval",
            "Large-PDF storage and operational uploads",
            "GoDaddy deployment and production cutover",
          ].map((text) => (
            <p className="admin-row" key={text}>
              <LockKeyhole size={16} aria-hidden="true" />
              {text}
            </p>
          ))}
        </section>
      </div>
      <DatabasePanel />
      <section className="admin-panel admin-stack">
        <h2>Browser draft recovery</h2>
        <p className="admin-muted">
          Existing local-storage drafts are read, never overwritten or removed.
          Valid records are loaded as preview drafts. Downloads below preserve
          the exact original contents, including malformed data.
        </p>
        {data.warnings.map((warning, i) => (
          <p className="admin-error" role="alert" key={i}>
            {warning}
          </p>
        ))}
        {data.recovery.length ? (
          data.recovery.map((item) => (
            <div
              className="admin-row admin-between admin-document"
              key={item.key}
            >
              <div>
                <strong>{item.key}</strong>
                <p className="admin-help">{item.message}</p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() =>
                  downloadBlob(
                    new Blob([item.raw], { type: "application/json" }),
                    `${item.key}-original.json`,
                  )
                }
              >
                <Download size={15} />
                Download original
              </Button>
            </div>
          ))
        ) : (
          <p className="admin-help">
            No legacy drafts were found. The preview starts with existing
            bundled content.
          </p>
        )}
      </section>
      <section className="admin-panel admin-stack">
        <h2>Document-upload planning boundary</h2>
        <p className="admin-muted">
          The meeting editor lets you classify PDFs and preview their placement.
          Selecting a file reads only its name, type, and size. The file is not
          uploaded, encoded, saved, or included in a backup. The proposed 50 MB
          limit is for workflow review, not a verified hosting capability.
        </p>
        <p className="admin-help">
          The storage provider, resumable-transfer behavior, private drafts, and
          GoDaddy backend compatibility require separate validation and
          approval.
        </p>
      </section>
    </section>
  );
}
