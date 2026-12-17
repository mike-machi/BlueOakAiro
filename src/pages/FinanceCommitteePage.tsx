import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Users,
  FileText,
  CheckCircle2,
  Download,
  Mail,
  DollarSign,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { usePublicCouncils } from "../lib/PublicCouncilProvider";
import { CouncilRosterSection } from "../components/shared/CouncilRoster";
import { financeCommittee } from "../data/governance";

const typeColors: Record<string, string> = {
  parent: "bg-oak-blue/10 text-oak-blue",
  community: "bg-oak-teal/10 text-oak-teal",
  administration: "bg-oak-gold/20 text-amber-700",
  faculty: "bg-oak-green/10 text-oak-green",
};

const typeLabels: Record<string, string> = {
  parent: "Parent Member",
  community: "Council Rep",
  administration: "Administration",
  faculty: "Faculty Rep",
};

export default function FinanceCommitteePage() {
  const content = usePublicCouncils();
  return (
    <>
      <title>Finance Committee — Blue Oak Charter School</title>
      <meta name="description" content="Learn about the Blue Oak Charter School Finance Committee, its members, meeting schedule, bylaws, fiscal policies, and how to get involved in school financial oversight." />
      <PageHeader
        title="Finance Committee"
        subtitle="Overseeing the financial health and fiscal responsibility of Blue Oak Charter School."
        breadcrumbs={[
          { label: "Community", href: "/community/councils-committees" },
          { label: "Finance Committee" },
        ]}
      />

      {/* Overview & Meeting Info */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Description */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
                About the Finance Committee
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {financeCommittee.description}
              </p>

              <h3 className="text-lg font-heading font-bold text-gray-900 mb-3">
                Committee Functions
              </h3>
              <div className="space-y-2">
                {financeCommittee.functions.map((fn, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-oak-teal mt-0.5 shrink-0" />
                    <span className="text-sm text-gray-600">{fn}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Meeting Info Card */}
            <div className="space-y-4">
              <div className="bg-oak-cream rounded-xl p-6 border border-oak-sand">
                <h3 className="font-heading font-bold text-gray-900 mb-4">
                  Meeting Information
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {financeCommittee.meetingSchedule}
                      </p>
                      <p className="text-xs text-gray-500">Regular meetings</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {financeCommittee.meetingTime}
                      </p>
                      <p className="text-xs text-gray-500">Start time</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        Open to the Public
                      </p>
                      <p className="text-xs text-gray-500">
                        Community members welcome
                      </p>
                    </div>
                  </div>
                </div>

                <Link
                  to="/community/agendas-minutes"
                  className="mt-5 flex items-center justify-center gap-2 w-full bg-oak-blue hover:bg-oak-blue-dark text-white font-medium py-2.5 rounded-lg transition-all text-sm"
                >
                  <FileText className="w-4 h-4" />
                  View Agendas & Minutes
                </Link>
              </div>

              {/* Documents */}
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-heading font-bold text-gray-900 mb-3">
                  Documents
                </h3>
                <div className="space-y-2">
                  <a
                    href="/community/agendas-minutes"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Meeting Schedule
                  </a>
                  <a
                    href="/docs/finance-committee/BOCC-BYLAWS-04.21.20.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Committee Bylaws (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Committee Bylaws
                  </a>
                  <a
                    href="/docs/reports/general/Charter-Renewal-Petition-2018-2023.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Charter Petition (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Charter Petition
                  </a>
                  <a
                    href="/docs/finance-committee/Conflict-of-Interest-Policy-approved-06.16.2020.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Conflict of Interest Policy (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Conflict of Interest Policy
                  </a>
                  <a
                    href="/docs/finance-committee/Fiscal-Policies-and-Procedures-Updated-July-2021.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Fiscal Policies Manual (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Fiscal Policies Manual
                  </a>
                  <Link
                    to="/about/reports-policies"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Board Policies
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Managed delivery is independently gated; preserve the complete bundled roster while off. */}
      {content.state === "ready" && content.source === "bundled" ? <>
      {/* Current Members */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-2xl font-heading font-bold text-gray-900">
              Current Members
            </h2>
            <div className="flex flex-wrap items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-oak-blue" />
                Parent
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-amber-600" />
                Admin
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-oak-green" />
                Faculty
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-oak-teal" />
                Council
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {financeCommittee.members.map((member) => (
              <div
                key={member.name}
                className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      member.type === "parent"
                        ? "bg-oak-blue text-white"
                        : member.type === "administration"
                        ? "bg-amber-600 text-white"
                        : member.type === "faculty"
                        ? "bg-oak-green text-white"
                        : "bg-oak-teal text-white"
                    }`}
                  >
                    {member.name
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">{member.name}</h3>
                    <p className="text-sm text-oak-blue font-medium">
                      {member.role}
                    </p>
                  </div>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full font-medium ${typeColors[member.type]}`}
                  >
                    {typeLabels[member.type]}
                  </span>
                  {member.nominated && (
                    <span className="text-xs text-gray-400">
                      Since {member.nominated}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      </> : <CouncilRosterSection council="bofc" />}

      {/* Join CTA */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <DollarSign className="w-12 h-12 text-oak-blue/20 mx-auto mb-4" />
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
            Join the Finance Committee
          </h2>
          <p className="text-gray-600 mb-5">
            {financeCommittee.howToJoin}
          </p>
          <a
            href={`mailto:${financeCommittee.contactEmail}`}
            className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg"
          >
            <Mail className="w-4 h-4" />
            Contact {financeCommittee.contactName}
          </a>
        </div>
      </section>
    </>
  );
}
