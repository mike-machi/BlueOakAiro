import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Users,
  FileText,
  ChevronRight,
  Download,
  CheckCircle2,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { usePublicCouncils } from "../lib/PublicCouncilProvider";
import { CouncilRosterSection } from "../components/shared/CouncilRoster";
import { charterCouncil } from "../data/governance";

const typeColors: Record<string, string> = {
  parent: "bg-oak-blue/10 text-oak-blue",
  community: "bg-oak-teal/10 text-oak-teal",
  administration: "bg-oak-gold/20 text-oak-gold",
  faculty: "bg-oak-green/10 text-oak-green",
};

const typeLabels: Record<string, string> = {
  parent: "Parent Member",
  community: "Community Member",
  administration: "Administration",
  faculty: "Faculty Representative",
};

export default function CharterCouncilPage() {
  const content = usePublicCouncils();
  return (
    <>
      <title>Charter Council — Blue Oak Charter School</title>
      <meta name="description" content="Learn about the Blue Oak Charter School Charter Council (BOCC), its members, meeting schedule, bylaws, and how to apply to serve on the governing board." />
      <PageHeader
        title="Charter Council"
        subtitle="The governing body of Blue Oak Charter School, dedicated to transparent leadership and community-driven decision making."
        breadcrumbs={[
          { label: "Community", href: "/community/councils-committees" },
          { label: "Charter Council" },
        ]}
      />

      {/* Overview & Meeting Info */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-6">
            {/* Description */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
                About the Charter Council
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {charterCouncil.description}
              </p>

              <h3 className="text-lg font-heading font-bold text-gray-900 mb-3">
                Council Functions
              </h3>
              <div className="grid sm:grid-cols-2 gap-2">
                {charterCouncil.functions.map((fn, i) => (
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
                        {charterCouncil.meetingSchedule}
                      </p>
                      <p className="text-xs text-gray-500">Regular meetings</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {charterCouncil.meetingTime}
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
                    Meeting Dates &amp; Schedule
                  </a>
                  <a
                    href="/docs/charter-council/BOCC-24-25-Terms.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Member Term Lengths (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Member Term Lengths
                  </a>
                  <a
                    href="/docs/charter-council/BOCC-BYLAWS-Updated-04.21.20.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Council Bylaws (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Council Bylaws
                  </a>
                  <a
                    href="/docs/charter-council/Board-Policy_-8270-Conflict-of-Interest-Code.docx-2.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Conflict of Interest Policy (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Conflict of Interest Policy
                  </a>
                  <a
                    href="/docs/policies/BP-1312.3-Uniform-Complaint.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Uniform Complaint Form (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Uniform Complaint Form
                  </a>
                  <Link
                    to="/about/reports-policies"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Board Policies
                  </Link>
                  <a
                    href="/docs/charter-council/Charter-Council-Application-4.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label="Council Application (opens PDF in new tab)"
                    className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue transition-colors py-1"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    Council Application
                  </a>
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
            <div className="flex items-center gap-3 text-xs">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-oak-blue" />
                Parent
              </span>
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-oak-teal" />
                Community
              </span>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {charterCouncil.members.map((member) => (
              <div
                key={member.name}
                className="bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${
                      member.type === "parent"
                        ? "bg-oak-blue text-white"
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
                  {member.termEnd && (
                    <span className="text-xs text-gray-400">
                      Term: {member.termEnd}
                    </span>
                  )}
                </div>
              </div>
            ))}

            {/* Vacant Seats */}
            <div className="bg-white/50 rounded-xl p-5 border border-dashed border-gray-300 flex flex-col items-center justify-center text-center">
              <Users className="w-8 h-8 text-gray-300 mb-2" />
              <p className="text-sm font-medium text-gray-500">
                Open Seat Available
              </p>
              <p className="text-xs text-gray-400 mt-1">
                Applications being accepted
              </p>
            </div>
          </div>
        </div>
      </section>

      </> : <CouncilRosterSection council="bocc" />}

      {/* Join CTA */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
            Interested in Serving?
          </h2>
          <p className="text-gray-600 mb-5">
            {charterCouncil.howToJoin}
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="/docs/charter-council/Charter-Council-Application-4.pdf"
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Download Application (opens PDF in new tab)"
              className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-8 py-3.5 rounded-xl transition-all shadow-md hover:shadow-lg"
            >
              <Download className="w-4 h-4" />
              Download Application
            </a>
            <Link
              to="/community/agendas-minutes"
              className="inline-flex items-center justify-center gap-2 bg-gray-50 hover:bg-gray-100 text-gray-700 font-semibold px-8 py-3.5 rounded-xl transition-all border border-gray-200"
            >
              View Meeting Schedule
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
