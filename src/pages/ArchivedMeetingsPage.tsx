import { useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import { FileText, ArrowLeft, Download } from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { type ArchivedCommittee } from "../data/archived-meetings";
import { PublicContentNotice } from "../lib/PublicContentProvider";
import { useSectionPublicContent } from "../lib/use-section-public-content";

export default function ArchivedMeetingsPage() {
  const content = useSectionPublicContent('meetings');
  const { committees, archivedYears } = content;
  const { year } = useParams<{ year: string }>();
  const { hash } = useLocation();
  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      document.getElementById(hash.slice(1))?.scrollIntoView({ block: "start" });
    });
    return () => cancelAnimationFrame(frame);
  }, [year, hash, content.state]);
  if (content.state !== "ready") return <PublicContentNotice label="Meeting Archives" />;
  // Route slugs use dashes (e.g. "2024-2025") while the data uses slashes ("2024/2025").
  const yearData = archivedYears.find(
    (y) => y.year === year || y.year.replace("/", "-") === year
  );

  if (!yearData) {
    return (
      <>
        <title>Archive Not Found — Blue Oak Charter School</title>
        <meta name="description" content="The requested meeting archive year could not be found. Browse available archives on the Agendas &amp; Minutes page." />
        <PageHeader
          title="Archive Not Found"
          subtitle="The requested archive year could not be found."
        />
        <section className="py-6">
          <div className="max-w-4xl mx-auto px-6 text-center">
            <p className="text-gray-600 mb-6">
              No archived documents found for "{year}".
            </p>
            <Link
              to="/community/agendas-minutes"
              className="inline-flex items-center gap-2 text-oak-blue hover:underline text-sm"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Agendas & Minutes
            </Link>
          </div>
        </section>
      </>
    );
  }

  // Keep the same four-card order as the current year. Merge duplicate archive
  // sections without discarding any meetings, and show empty states when needed.
  const archiveCommittees: ArchivedCommittee[] = committees.map((committee) => ({
    name: committee.name,
    abbrev: committee.abbrev,
    meetings: yearData.committees
      .filter((archived) => archived.abbrev.toLowerCase() === committee.abbrev.toLowerCase())
      .flatMap((archived) => archived.meetings),
  }));
  // Preserve any additional historic bodies that are not part of today's four.
  archiveCommittees.push(...yearData.committees.filter((archived) =>
    !committees.some((committee) => committee.abbrev.toLowerCase() === archived.abbrev.toLowerCase())
  ));

  const archiveTitle = `Agendas & Minutes — ${yearData.year}`;
  return (
    <>
      <title>{archiveTitle} — Blue Oak Charter School</title>
      <meta name="description" content={`Archived meeting agendas, minutes, and packets for Blue Oak Charter School governing bodies — fiscal year ${yearData.year}.`} />
      <PageHeader
        title={`Agendas & Minutes — ${yearData.year}`}
        subtitle="Archived meeting documents"
        breadcrumbs={[
          { label: "Community", href: "/community/councils-committees" },
          { label: "Agendas & Minutes", href: "/community/agendas-minutes" },
          { label: yearData.year },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          {/* Back link */}
          <Link
            to="/community/agendas-minutes"
            className="inline-flex items-center gap-2 text-oak-blue hover:underline mb-6 text-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Current Year
          </Link>

          {/* Committees */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
            {archiveCommittees.map((committee, cIdx) => (
              <div
                key={`${committee.abbrev}-${cIdx}`}
                id={committee.abbrev.toLowerCase()}
                className="bg-white border border-gray-100 rounded-xl overflow-hidden scroll-mt-28"
              >
                <div className="px-4 sm:px-5 py-3 border-b border-gray-100 bg-gray-50/50">
                  <h2 className="text-sm font-heading font-bold text-gray-900">
                    {committee.name}
                    <span className="text-gray-400 font-normal ml-2 text-xs">
                      {committee.abbrev}
                    </span>
                  </h2>
                </div>

                <div className="divide-y divide-gray-50">
                  {committee.meetings.length === 0 && (
                    <p className="px-4 sm:px-5 py-5 text-sm text-gray-500">
                      No meeting documents have been posted for this council or committee for {yearData.year.replace("/", "–")}.
                    </p>
                  )}
                  {committee.meetings.map((meeting, idx) => (
                    <div
                      key={idx}
                      className="px-4 sm:px-5 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 hover:bg-gray-50/50 transition-colors"
                    >
                      <span className="text-sm font-medium text-gray-900 sm:w-44 shrink-0">
                        {meeting.date}
                        {meeting.note && (
                          <span className="block text-xs text-oak-gold">{meeting.note}</span>
                        )}
                      </span>

                      <div className="flex flex-wrap gap-1.5">
                        {meeting.agendaUrls?.map((link, i) => (
                          <a
                            key={`a-${i}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-oak-blue/5 text-oak-blue text-xs font-medium rounded-md hover:bg-oak-blue/10 transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            Agenda{meeting.agendaUrls!.length > 1 ? ` ${i + 1}` : ""}
                          </a>
                        ))}
                        {meeting.minutesUrls?.map((link, i) => (
                          <a
                            key={`m-${i}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-oak-teal/5 text-oak-teal text-xs font-medium rounded-md hover:bg-oak-teal/10 transition-colors"
                          >
                            <Download className="w-3 h-3" />
                            Minutes{meeting.minutesUrls!.length > 1 ? ` ${i + 1}` : ""}
                          </a>
                        ))}
                        {meeting.packetUrls?.map((link, i) => (
                          <a
                            key={`p-${i}`}
                            href={link.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 px-2.5 py-1 bg-oak-green/5 text-oak-green text-xs font-medium rounded-md hover:bg-oak-green/10 transition-colors"
                          >
                            <FileText className="w-3 h-3" />
                            Packet{meeting.packetUrls!.length > 1 ? ` ${i + 1}` : ""}
                          </a>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Year navigation */}
          <div className="mt-10 flex flex-wrap gap-2 justify-center">
            {archivedYears.map((y) => {
              const slug = y.year.replace("/", "-");
              return (
                <Link
                  key={y.year}
                  to={`/community/agendas-minutes/archive/${slug}`}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                    y.year === year || slug === year
                      ? "bg-oak-blue text-white"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {y.year}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
