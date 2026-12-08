import { Link } from "react-router-dom";
import {
  Calendar,
  Download,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import PdfViewer from "../components/shared/PdfViewer";

/** Blue Oak's school events calendar, displayed in month view and Pacific time. */
const GOOGLE_CALENDAR_SRC =
  "https://calendar.google.com/calendar/embed?src=blueoakcharterschool.org_200r2qjci50bm6bj96gqf6o0u0%40group.calendar.google.com&ctz=America%2FLos_Angeles&mode=MONTH&showTitle=0&showPrint=0&showTabs=1&showCalendars=0";

function PdfEmbed({
  title,
  url,
  icon: Icon,
  iconColor,
  badge,
  crop,
}: {
  title: string;
  url: string;
  icon: typeof Calendar;
  iconColor: string;
  badge?: string;
  crop?: { left?: number; right?: number; top?: number; bottom?: number };
}) {
  return (
    <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
      {/* Compact header */}
      <div className="flex items-center justify-between gap-3 px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${iconColor}`}>
            <Icon className="w-4 h-4" />
          </div>
          <h2 className="font-heading font-bold text-gray-900 text-sm truncate">{title}</h2>
          {badge && (
            <span className="text-[10px] bg-oak-green/10 text-oak-green px-1.5 py-0.5 rounded-full font-medium shrink-0">
              {badge}
            </span>
          )}
        </div>
        <a
          href={url}
          download
          className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold text-oak-blue bg-oak-blue/5 hover:bg-oak-blue/10 rounded-lg transition-colors shrink-0"
        >
          <Download className="w-3 h-3" />
          PDF
        </a>
      </div>

      {/* Match the Google calendar's responsive inset and full available width. */}
      <div className="p-3 sm:p-4">
        <PdfViewer url={url} scale={2} crop={crop} />
      </div>
    </div>
  );
}

export default function CalendarPage() {
  return (
    <>
      <PageHeader
        title="Calendar & Events"
        subtitle="School calendars, events, and important dates"
        breadcrumbs={[
          { label: "Resources", href: "/resources/parents" },
          { label: "Calendar & Events" },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 space-y-8">
          {/* Full-width month calendar takes priority over reference documents. */}
              <div className="bg-white border border-gray-100 rounded-xl overflow-hidden">
                <div className="flex items-center gap-2.5 px-4 py-3 border-b border-gray-100">
                  <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 bg-oak-blue/10 text-oak-blue">
                    <Calendar className="w-4 h-4" />
                  </div>
                  <h2 className="font-heading font-bold text-gray-900 text-sm">School Events Calendar</h2>
                  <span className="text-[10px] bg-oak-blue/10 text-oak-blue px-1.5 py-0.5 rounded-full font-medium shrink-0">
                    Live
                  </span>
                </div>
                <div className="px-4 pt-3 sm:px-6">
                  <p className="text-sm text-gray-600">Browse school events by month. Select an event for details. All times are Pacific.</p>
                  <p className="mt-1 text-xs text-gray-500 md:hidden">Swipe across the calendar to see the full week.</p>
                </div>
                <div
                  className="m-3 overflow-x-auto rounded-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-oak-blue sm:m-4"
                  role="region"
                  aria-label="School events month calendar; scroll horizontally on small screens"
                  tabIndex={0}
                >
                  <iframe
                    title="Blue Oak School Events Calendar — Month View"
                    src={GOOGLE_CALENDAR_SRC}
                    className="w-full min-w-[680px] h-[620px] lg:h-[740px] border-0"
                    loading="lazy"
                  />
                </div>
              </div>

          {/* Full-width annual calendar aligned with the Google calendar above. */}
          <PdfEmbed
            title="2026–27 School Calendar"
            url="/docs/calendar/School-Calendar-2026-27.pdf"
            icon={Calendar}
            iconColor="bg-oak-blue/10 text-oak-blue"
            badge="Current Year"
            crop={{ left: 0.14, right: 0.12, top: 0.04, bottom: 0.04 }}
          />

          {/* Community Calendar callout */}
          <div className="bg-oak-cream border border-oak-sand rounded-xl p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center shrink-0">
              <Calendar className="w-6 h-6 text-oak-blue" />
            </div>
            <div className="flex-1">
              <h3 className="font-heading font-bold text-gray-900 mb-1">Community Calendar</h3>
              <p className="text-sm text-gray-600">
                Browse school events in the calendar above. For meeting schedules and documents, visit the{" "}
                <Link to="/community/agendas-minutes" className="text-oak-blue hover:underline font-medium">
                  Agendas & Minutes
                </Link>{" "}
                page.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
