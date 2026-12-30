import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Calendar,
  ChevronDown,
  Clock,
  Download,
  Archive,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { currentFiscalYear, type Committee } from "../data/meeting-documents";
import { PublicContentNotice } from "../lib/PublicContentProvider";
import { useSectionPublicContent } from "../lib/use-section-public-content";


function DocLink({
  href,
  color,
  label,
}: {
  href: string;
  color: string;
  label: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${color}`}
    >
      <Download className="w-3 h-3" />
      {label}
    </a>
  );
}

function CommitteeSection({ committee, year, bundled }: { committee: Committee; year: typeof currentFiscalYear; bundled: boolean }) {
  const [expanded, setExpanded] = useState(true);

  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      <button
        type="button"
        aria-expanded={expanded}
        onClick={() => setExpanded(!expanded)}
        className="w-full h-auto rounded-none justify-start whitespace-normal flex items-center gap-3 p-4 sm:p-5 hover:bg-gray-50 transition-colors text-left"
      >
        <div className={`w-2.5 h-2.5 rounded-full ${committee.color} shrink-0`} />
        <div className="flex-1 min-w-0">
          <h3 className="font-heading font-bold text-gray-900 text-sm sm:text-base">
            {committee.name}
            <span className="text-gray-400 font-normal ml-2 text-xs">
              {committee.abbrev}
            </span>
          </h3>
          <p className="text-xs text-gray-500 flex items-center gap-1 mt-0.5">
            <Clock className="w-3 h-3" />
            {committee.schedule}
          </p>
        </div>
        <span className="text-xs text-gray-400 tabular-nums">
          {bundled ? "12 months" : `${committee.meetings.length} meetings`}
        </span>
        <ChevronDown
          className={`w-4 h-4 text-gray-400 transition-transform ${expanded ? "rotate-180" : ""}`}
        />
      </button>

      {expanded && (
        <div className="border-t border-gray-100 divide-y divide-gray-50">
          <div className="px-4 sm:px-5 py-4">
            <h4 className="font-semibold text-sm text-gray-900">{year.label} Meeting Documents</h4>
            <p className="text-xs text-gray-500 mt-1">{year.period}</p>
            <p className="text-xs text-gray-500 mt-2">{bundled ? "Monthly document slots are shown below. A month without files does not confirm a meeting date." : "Only published, confirmed meeting records are listed below."}</p>
          </div>
          {committee.meetings.length === 0 && (
            <div className="px-4 sm:px-5 py-5 text-sm text-gray-600">
              <p>No meeting documents have been posted for this fiscal year yet.</p>
              <p className="mt-1">View earlier documents under Previous Years below.</p>
            </div>
          )}
          {committee.meetings.map((m, index) => (
            <div key={`${m.date}-${m.note || ""}-${index}`} className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 hover:bg-gray-50/50 transition-colors">
              <div className="sm:w-44 shrink-0">
                <span className="text-sm font-medium text-gray-900">{m.date}</span>
                {m.note && (
                  <span className="block text-xs text-oak-gold">{m.note}</span>
                )}
              </div>
              <div className="flex flex-wrap gap-2">
                {m.documents?.map(d => <DocLink key={d.id} href={d.url} color="bg-oak-blue/5 text-oak-blue hover:bg-oak-blue/10" label={d.label} />)}
                {!m.documents?.length && !m.agendaUrl && !m.minutesUrl && !m.packetUrl && (
                  <span className="text-xs text-gray-500">No documents posted.</span>
                )}
                {m.agendaUrl && (
                  <DocLink href={m.agendaUrl} color="bg-oak-blue/5 text-oak-blue hover:bg-oak-blue/10" label="Agenda" />
                )}
                {m.minutesUrl && (
                  <DocLink href={m.minutesUrl} color="bg-oak-teal/5 text-oak-teal hover:bg-oak-teal/10" label="Minutes" />
                )}
                {m.packetUrl && (
                  <DocLink href={m.packetUrl} color="bg-oak-green/5 text-oak-green hover:bg-oak-green/10" label="Packet" />
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default function AgendasMinutesPage() {
  const content = useSectionPublicContent('meetings');
  const { committees, archivedYears, currentFiscalYear: year } = content;
  if (content.state !== "ready") return <PublicContentNotice label="Agendas & Minutes" />;
  const latestArchive = [...archivedYears].sort((a, b) => b.year.localeCompare(a.year))[0];

  return (
    <>
      <title>Agendas &amp; Minutes — Blue Oak Charter School</title>
      <meta name="description" content="Browse meeting agendas, minutes, and packets for Blue Oak Charter School governing bodies including the Charter Council, Finance Committee, Parent Council, and Facilities Committee." />
      <PageHeader
        title="Agendas & Minutes"
        subtitle={`${year.label} meeting documents for Blue Oak governing bodies`}
        breadcrumbs={[
          { label: "Community", href: "/community/councils-committees" },
          { label: "Agendas & Minutes" },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Info banner */}
          <div className="bg-oak-cream border border-oak-sand rounded-xl p-4 mb-5 flex items-start gap-3">
            <Calendar className="w-8 h-8 text-oak-blue shrink-0 mt-0.5" />
            <div className="text-sm">
              <p className="font-semibold text-gray-900">All meetings are open to the public.</p>
              <p className="text-gray-600 mt-0.5">
                Agendas are posted 72 hours prior. Minutes are posted after approval.
                See the{" "}
                <Link to="/community/charter-council" className="text-oak-blue hover:underline font-medium">
                  Charter Council
                </Link>{" "}
                page for meeting locations.
              </p>
            </div>
          </div>

          {/* Committee sections */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start mb-5">
            {committees.map((c) => (
              <CommitteeSection key={c.abbrev} committee={c} year={year} bundled={content.source === "bundled"} />
            ))}
          </div>

          {!committees.length && <p className="text-gray-600 py-6">No meeting documents are currently published. <Link to="/contact" className="text-oak-blue underline">Contact the school</Link> for assistance.</p>}
          {latestArchive && (
            <div className="flex justify-center border-t border-gray-100 pt-6">
              <Link
                to={`/community/agendas-minutes/archive/${latestArchive.year.replace("/", "-")}`}
                className="inline-flex items-center gap-2 rounded-lg border border-oak-blue/20 bg-oak-blue/5 px-5 py-3 text-sm font-semibold text-oak-blue transition-colors hover:bg-oak-blue/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-oak-blue"
              >
                <Archive className="w-4 h-4" />
                Previous Years
              </Link>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
