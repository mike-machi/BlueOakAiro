import { useState } from "react";
import {
  FileText,
  ChevronDown,
  ChevronRight,
  ExternalLink,
  Download,
  BookOpen,
  Scale,
  DollarSign,
  ClipboardList,
  BarChart3,
  Shield,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import {
  keyReports,
  sarcReports,
  lcapDocuments,
  boardPolicies,
  salarySchedules,
  otherDocuments,
} from "../data/reports";

function DocumentLink({ title, url }: { title: string; url: string }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors group"
    >
      <FileText className="w-5 h-5 text-oak-blue shrink-0" />
      <span className="text-gray-700 group-hover:text-oak-blue transition-colors text-sm">
        {title}
      </span>
      <ExternalLink className="w-4 h-4 text-gray-400 ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
    </a>
  );
}

function PolicySection({
  series,
  label,
  policies,
}: {
  series: string;
  label: string;
  policies: { number: string; title: string; url: string }[];
}) {
  const [open, setOpen] = useState(false);

  return (
    <div className="border border-gray-100 rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center gap-3 p-4 hover:bg-gray-50 transition-colors text-left"
      >
        {open ? (
          <ChevronDown className="w-5 h-5 text-oak-blue shrink-0" />
        ) : (
          <ChevronRight className="w-5 h-5 text-gray-400 shrink-0" />
        )}
        <span className="font-semibold text-gray-900">{series} Series</span>
        <span className="text-gray-500">— {label}</span>
        <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-1 rounded-full">
          {policies.length}
        </span>
      </button>
      {open && (
        <div className="border-t border-gray-100 bg-gray-50/50 px-4 pb-3">
          {policies.map((p) => (
            <a
              key={p.number}
              href={p.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 p-2.5 rounded-lg hover:bg-white transition-colors group"
            >
              <span className="text-xs font-mono text-oak-blue bg-oak-blue/10 px-2 py-0.5 rounded shrink-0">
                #{p.number}
              </span>
              <span className="text-sm text-gray-700 group-hover:text-oak-blue transition-colors">
                {p.title}
              </span>
              <Download className="w-3.5 h-3.5 text-gray-400 ml-auto shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

export default function ReportsPoliciesPage() {
  const [activeTab, setActiveTab] = useState<"reports" | "policies" | "lcap" | "salary">("reports");

  const tabs = [
    { id: "reports" as const, label: "Reports", icon: BarChart3, count: keyReports.length + sarcReports.length + otherDocuments.length },
    { id: "policies" as const, label: "Board Policies", icon: Scale, count: boardPolicies.reduce((sum, s) => sum + s.policies.length, 0) },
    { id: "lcap" as const, label: "LCAP", icon: ClipboardList, count: lcapDocuments.length },
    { id: "salary" as const, label: "Salary & HR", icon: DollarSign, count: salarySchedules.length },
  ];

  return (
    <>
      <PageHeader
        title="Reports & Policies"
        subtitle="Transparency and accountability documents for our school community"
        breadcrumbs={[
          { label: "About", href: "/about/our-school" },
          { label: "Reports & Policies" },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-6xl mx-auto px-6">
          {/* Tab navigation */}
          <div className="flex flex-wrap gap-2 mb-6 border-b border-gray-200 pb-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                  activeTab === tab.id
                    ? "bg-oak-blue text-white shadow-md"
                    : "text-gray-600 hover:bg-gray-100"
                }`}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
                <span
                  className={`text-xs px-1.5 py-0.5 rounded-full ${
                    activeTab === tab.id
                      ? "bg-white/20 text-white"
                      : "bg-gray-200 text-gray-500"
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          {/* Reports tab */}
          {activeTab === "reports" && (
            <div className="space-y-5">
              {/* Key Reports */}
              <div>
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-oak-blue" />
                  Key Reports
                </h2>
                <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-100">
                  {keyReports.map((r) => (
                    <DocumentLink key={r.title} title={r.title} url={r.url} />
                  ))}
                </div>
              </div>

              {/* SARC Reports */}
              <div>
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-2 flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-oak-teal" />
                  School Accountability Report Cards (SARC)
                </h2>
                <p className="text-sm text-gray-500 mb-4">
                  Annual reports on school conditions, student demographics, and academic performance.{" "}
                  <a
                    href="https://www.cde.ca.gov/ta/ac/sa/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-oak-blue hover:underline"
                  >
                    Learn more about SARCs at CDE →
                  </a>
                </p>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {sarcReports.map((r) => (
                    <a
                      key={r.year}
                      href={r.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-3 p-3 bg-white border border-gray-100 rounded-xl hover:border-oak-blue/30 hover:shadow-sm transition-all group"
                    >
                      <div className="w-10 h-10 bg-oak-teal/10 rounded-lg flex items-center justify-center shrink-0">
                        <FileText className="w-5 h-5 text-oak-teal" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm text-gray-900 group-hover:text-oak-blue transition-colors">
                          {r.year}
                        </p>
                        <p className="text-xs text-gray-500">SARC Report</p>
                      </div>
                    </a>
                  ))}
                </div>
              </div>

              {/* El Dorado SELPA */}
              <div>
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Shield className="w-5 h-5 text-oak-green" />
                  El Dorado Charter SELPA
                </h2>
                <div className="bg-white border border-gray-100 rounded-xl p-4">
                  <p className="text-gray-600 text-sm mb-3">
                    Blue Oak Charter School is a member of the El Dorado Charter SELPA for special education services.
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <a
                      href="https://charterselpa.org/governance/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-oak-blue hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Governance
                    </a>
                    <a
                      href="https://charterselpa.org/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 text-sm text-oak-blue hover:underline"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      CharterSELPA Website
                    </a>
                  </div>
                </div>
              </div>

              {/* Other Documents */}
              <div>
                <h2 className="text-xl font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-5 h-5 text-oak-gold" />
                  Other Reports & Documents
                </h2>
                <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-100">
                  {otherDocuments.map((r) => (
                    <DocumentLink key={r.title} title={r.title} url={r.url} />
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Board Policies tab */}
          {activeTab === "policies" && (
            <div className="space-y-3">
              <p className="text-gray-600 mb-6">
                Board policies govern the operations of Blue Oak Charter School. Click on a series to view
                individual policies.
              </p>
              {boardPolicies.map((series) => (
                <PolicySection
                  key={series.series}
                  series={series.series}
                  label={series.label}
                  policies={series.policies}
                />
              ))}
            </div>
          )}

          {/* LCAP tab */}
          {activeTab === "lcap" && (
            <div>
              <p className="text-gray-600 mb-6">
                The Local Control and Accountability Plan (LCAP) is a three-year plan that describes the
                goals, actions, services, and expenditures to support positive student outcomes.
              </p>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {lcapDocuments.map((doc) => (
                  <a
                    key={doc.year}
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-4 p-5 bg-white border border-gray-100 rounded-xl hover:border-oak-blue/30 hover:shadow-md transition-all group"
                  >
                    <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center shrink-0">
                      <ClipboardList className="w-6 h-6 text-oak-blue" />
                    </div>
                    <div>
                      <p className="font-bold text-gray-900 group-hover:text-oak-blue transition-colors">
                        {doc.year}
                      </p>
                      <p className="text-sm text-gray-500">LCAP Document</p>
                    </div>
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* Salary tab */}
          {activeTab === "salary" && (
            <div>
              <p className="text-gray-600 mb-6">
                Current salary schedules for all employee classifications.
              </p>
              <div className="bg-white border border-gray-100 rounded-xl divide-y divide-gray-100">
                {salarySchedules.map((doc) => (
                  <DocumentLink key={doc.title} title={doc.title} url={doc.url} />
                ))}
              </div>
              <div className="mt-8 p-5 bg-oak-cream rounded-xl border border-oak-sand">
                <h3 className="font-semibold text-gray-900 mb-2">Employment Opportunities</h3>
                <p className="text-sm text-gray-600 mb-3">
                  Interested in joining Blue Oak Charter School? View current openings on EdJoin.
                </p>
                <a
                  href="https://www.edjoin.org/blueoakcharterschool"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-oak-blue hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  View Open Positions on EdJoin
                </a>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
