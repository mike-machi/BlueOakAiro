import { Link } from "react-router-dom";
import {
  Users,
  DollarSign,
  Heart,
  Shield,
  BookOpen,
  Briefcase,
  Building2,
  ChevronRight,
  Calendar,
  Clock,
  ArrowRight,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { usePublicCouncils, PublicCouncilNotice } from "../lib/PublicCouncilProvider";
import { councilMemberCount } from "../lib/council-public";
import type { CouncilKey } from "../data/governance-membership";
import { charterCouncil, financeCommittee, parentCouncil, advisoryTeams } from "../data/governance";

const councilCards = [
  {
    name: "Charter Council",
    abbreviation: "BOCC",
    icon: <Shield className="w-6 h-6" />,
    description: charterCouncil.description.slice(0, 200) + "...",
    schedule: charterCouncil.meetingSchedule,
    time: charterCouncil.meetingTime,
    members: charterCouncil.members.length,
    link: "/community/charter-council",
    color: "bg-oak-blue",
    lightColor: "bg-oak-blue/10 text-oak-blue",
  },
  {
    name: "Finance Committee",
    abbreviation: "BOFC",
    icon: <DollarSign className="w-6 h-6" />,
    description: financeCommittee.description.slice(0, 200) + "...",
    schedule: financeCommittee.meetingSchedule,
    time: financeCommittee.meetingTime,
    members: financeCommittee.members.length,
    link: "/community/finance-committee",
    color: "bg-oak-teal",
    lightColor: "bg-oak-teal/10 text-oak-teal",
  },
  {
    name: "Parent Council",
    abbreviation: "BOPC",
    icon: <Heart className="w-6 h-6" />,
    description: parentCouncil.description.slice(0, 200) + "...",
    schedule: parentCouncil.meetingSchedule,
    time: parentCouncil.meetingTime,
    members: parentCouncil.officers.filter((o) => !o.vacant).length + parentCouncil.liaisons.filter((l) => !l.vacant).length,
    link: "/community/parent-council",
    color: "bg-oak-gold",
    lightColor: "bg-oak-gold/20 text-amber-700",
  },
];

const advisoryIcons = [
  <BookOpen className="w-5 h-5" />,
  <Briefcase className="w-5 h-5" />,
  <Building2 className="w-5 h-5" />,
];

export default function CouncilsCommitteesPage() {
  const content = usePublicCouncils();
  return (
    <>
      <PageHeader
        title="Councils & Committees"
        subtitle="Blue Oak Charter School is governed by community members, parents, and staff working together to serve our students."
        breadcrumbs={[
          { label: "Community" },
          { label: "Councils & Committees" },
        ]}
      />

      {/* Governance Overview */}
      <section className="py-12 lg:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="max-w-3xl">
            <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
              How Blue Oak Is Governed
            </h2>
            <p className="text-gray-600 leading-relaxed">
              As a public charter school, Blue Oak operates with a governance
              structure that ensures transparency, community participation, and
              accountability. Our Charter Council serves as the school's governing
              board, supported by standing committees that focus on finances,
              parent engagement, and facilities. All meetings are open to the public.
            </p>
          </div>
        </div>
      </section>

      {/* Main Councils */}
      <section className="py-12 lg:py-10 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-8">
            Governing Bodies
          </h2>

          {(content.state === "error" || content.state === "unpublished") && <PublicCouncilNotice label="Council membership counts" />}
          {content.source === "published" && content.state === "ready" && <p className="text-sm text-gray-600 mb-6">Counts include distinct people in filled roles across each council. Vacancies are excluded.</p>}
          <div className="grid lg:grid-cols-3 gap-6">
            {councilCards.map((council) => (
              <Link
                key={council.abbreviation}
                to={council.link}
                className="group bg-white rounded-xl border border-gray-100 overflow-hidden hover:shadow-lg hover:border-gray-200 transition-all duration-300"
              >
                {/* Color Bar */}
                <div className={`h-1.5 ${council.color}`} />

                <div className="p-6">
                  {/* Icon + Name */}
                  <div className="flex items-start gap-3 mb-4">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center ${council.lightColor}`}
                    >
                      {council.icon}
                    </div>
                    <div>
                      <h3 className="text-lg font-heading font-bold text-gray-900 group-hover:text-oak-blue transition-colors">
                        {council.name}
                      </h3>
                      <span className="text-xs font-medium text-gray-400">
                        {council.abbreviation}
                      </span>
                    </div>
                  </div>

                  {/* Description */}
                  <p className="text-sm text-gray-600 leading-relaxed mb-5">
                    {council.description}
                  </p>

                  {/* Meta */}
                  <div className="space-y-2 mb-5">
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Calendar className="w-3.5 h-3.5" />
                      {council.schedule}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Clock className="w-3.5 h-3.5" />
                      {council.time}
                    </div>
                    <div className="flex items-center gap-2 text-xs text-gray-500">
                      <Users className="w-3.5 h-3.5" />
                      {content.state === 'ready'
                        ? `${content.source === 'bundled' ? council.members : councilMemberCount(content.data!,council.abbreviation.toLowerCase() as CouncilKey)} current members`
                        : content.state === 'loading'
                          ? <span role="status" className="inline-block h-4 w-32 rounded bg-oak-sand/40 motion-safe:animate-pulse"><span className="sr-only">Loading membership count</span></span>
                          : 'Membership count unavailable'}
                    </div>
                  </div>

                  {/* Link */}
                  <div className="flex items-center gap-1 text-sm font-medium text-oak-blue group-hover:gap-2 transition-all">
                    Learn More
                    <ChevronRight className="w-4 h-4" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Advisory Teams */}
      <section className="py-12 lg:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Advisory Teams
          </h2>
          <p className="text-gray-600 mb-8">
            In addition to our governing bodies, these advisory teams support
            specific aspects of school operations and culture.
          </p>

          <div className="grid sm:grid-cols-2 gap-4">
            {advisoryTeams.map((team, i) => (
              <div
                key={team.name}
                className="bg-oak-cream rounded-xl p-6 border border-oak-sand hover:shadow-md transition-all"
              >
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-oak-blue/10 flex items-center justify-center text-oak-blue shrink-0">
                    {advisoryIcons[i]}
                  </div>
                  <div>
                    <h3 className="font-heading font-bold text-gray-900">
                      {team.name}
                    </h3>
                    {"abbreviation" in team && (
                      <span className="text-xs text-gray-400 font-medium">
                        {(team as { abbreviation?: string }).abbreviation}
                      </span>
                    )}
                    <p className="text-sm text-gray-600 mt-1 leading-relaxed">
                      {team.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-12 lg:py-10 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6">
            Quick Links
          </h2>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {[
              {
                label: "Agendas & Minutes",
                desc: "Meeting documents archive",
                link: "/community/agendas-minutes",
              },
              {
                label: "Reports & Policies",
                desc: "Board policies and reports",
                link: "/about/reports-policies",
              },
              {
                label: "Contact Us",
                desc: "Get in touch with the school",
                link: "/contact",
              },
            ].map((item) => (
              <Link
                key={item.label}
                to={item.link}
                className="group bg-white rounded-xl p-5 border border-gray-100 hover:shadow-md hover:border-gray-200 transition-all"
              >
                <h3 className="font-semibold text-gray-900 group-hover:text-oak-blue transition-colors flex items-center gap-1">
                  {item.label}
                  <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-sm text-gray-500 mt-1">{item.desc}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Users className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white mb-4">
            Your Voice Matters
          </h2>
          <p className="text-white/75 mb-8">
            Blue Oak thrives because of community involvement. Whether you attend
            a meeting, volunteer for an event, or join a committee — every
            contribution strengthens our school.
          </p>
          <Link
            to="/contact"
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-oak-blue-dark font-semibold px-8 py-3.5 rounded-xl transition-all shadow-lg"
          >
            Get Involved
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>
    </>
  );
}
