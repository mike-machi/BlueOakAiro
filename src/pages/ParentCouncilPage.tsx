import { Link } from "react-router-dom";
import {
  Calendar,
  Clock,
  Users,
  CheckCircle2,
  Mail,
  Heart,
  Star,
  TreePine,
  Sun,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import { usePublicCouncils } from "../lib/PublicCouncilProvider";
import { CouncilRosterSection } from "../components/shared/CouncilRoster";
import { parentCouncil } from "../data/governance";

export default function ParentCouncilPage() {
  const content = usePublicCouncils();
  return (
    <>
      <PageHeader
        title="Parent Council"
        subtitle="Bringing families together to build community, support our school, and celebrate the Blue Oak experience."
        breadcrumbs={[
          { label: "Community", href: "/community/councils-committees" },
          { label: "Parent Council" },
        ]}
      />

      {/* Overview */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-4">
                About the Parent Council
              </h2>
              <p className="text-gray-600 leading-relaxed mb-6">
                {parentCouncil.description}
              </p>

              <h3 className="text-lg font-heading font-bold text-gray-900 mb-3">
                What We Do
              </h3>
              <div className="space-y-2">
                {parentCouncil.functions.map((fn, i) => (
                  <div key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-oak-teal mt-0.5 shrink-0" />
                    <span className="text-sm text-gray-600">{fn}</span>
                  </div>
                ))}
              </div>

              {/* Code of Conduct */}
              <div className="mt-8 bg-oak-cream rounded-xl p-6 border border-oak-sand">
                <h3 className="font-heading font-bold text-gray-900 mb-2">
                  Code of Conduct
                </h3>
                <p className="text-sm text-gray-600 leading-relaxed">
                  All Parent Council members and attendees are expected to maintain
                  respectful, constructive communication. We are committed to
                  creating a welcoming environment where all voices are heard and
                  valued. Please review the full Code of Conduct available at meetings.
                </p>
              </div>
            </div>

            {/* Meeting Info */}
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
                        {parentCouncil.meetingSchedule}
                      </p>
                      <p className="text-xs text-gray-500">Regular meetings</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        {parentCouncil.meetingTime}
                      </p>
                      <p className="text-xs text-gray-500">Start time</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-oak-blue" />
                    <div>
                      <p className="text-sm font-medium text-gray-900">
                        All Parents Welcome
                      </p>
                      <p className="text-xs text-gray-500">
                        Open to all Blue Oak families
                      </p>
                    </div>
                  </div>
                </div>

                <a
                  href={`mailto:${parentCouncil.contactEmail}`}
                  className="mt-5 flex items-center justify-center gap-2 w-full bg-oak-blue hover:bg-oak-blue-dark text-white font-medium py-2.5 rounded-lg transition-all text-sm"
                >
                  <Mail className="w-4 h-4" />
                  Contact Parent Council
                </a>
              </div>

              {/* Parent Concerns */}
              <div className="bg-white rounded-xl p-6 border border-gray-200">
                <h3 className="font-heading font-bold text-gray-900 mb-2">
                  Have a Concern?
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Blue Oak follows a 4-step resolution process for parent concerns.
                  Start by speaking directly with your child's teacher.
                </p>
                <Link
                  to="/resources/parents"
                  className="text-sm text-oak-blue hover:text-oak-blue-dark font-medium"
                >
                  Learn about the resolution process →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Managed delivery is independently gated; preserve the complete bundled roster while off. */}
      {content.state === "ready" && content.source === "bundled" ? <>
      {/* Officers & Liaisons */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-5">
            Officers & Liaisons
          </h2>

          <div className="grid lg:grid-cols-2 gap-6">
            {/* Officers */}
            <div>
              <h3 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Star className="w-5 h-5 text-oak-gold" />
                Officers
              </h3>
              <div className="space-y-3">
                {parentCouncil.officers.map((officer, i) => (
                  <div
                    key={i}
                    className={`bg-white rounded-xl p-4 border ${
                      officer.vacant
                        ? "border-dashed border-gray-300"
                        : "border-gray-100"
                    } flex items-center gap-3`}
                  >
                    {officer.vacant ? (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                          <Users className="w-5 h-5 text-gray-300" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 italic">Vacant</p>
                          <p className="text-sm text-oak-blue font-medium">
                            {officer.role}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-oak-blue text-white flex items-center justify-center font-bold text-sm">
                          {officer.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {officer.name}
                          </h4>
                          <p className="text-sm text-oak-blue font-medium">
                            {officer.role}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Liaisons */}
            <div>
              <h3 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5 text-oak-teal" />
                Liaisons
              </h3>
              <div className="space-y-3">
                {parentCouncil.liaisons.map((liaison, i) => (
                  <div
                    key={i}
                    className={`bg-white rounded-xl p-4 border ${
                      liaison.vacant
                        ? "border-dashed border-gray-300"
                        : "border-gray-100"
                    } flex items-center gap-3`}
                  >
                    {liaison.vacant ? (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-gray-100 flex items-center justify-center">
                          <Users className="w-5 h-5 text-gray-300" />
                        </div>
                        <div>
                          <p className="text-sm text-gray-400 italic">Vacant</p>
                          <p className="text-sm text-oak-teal font-medium">
                            {liaison.role}
                          </p>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="w-10 h-10 rounded-xl bg-oak-teal text-white flex items-center justify-center font-bold text-sm">
                          {liaison.name
                            .split(" ")
                            .map((n) => n[0])
                            .join("")}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">
                            {liaison.name}
                          </h4>
                          <p className="text-sm text-oak-teal font-medium">
                            {liaison.role}
                          </p>
                        </div>
                      </>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Parent Representatives */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Parent Representatives
          </h2>
          <p className="text-gray-600 mb-5">
            Each grade has parent representatives who serve as liaisons between families and the Parent Council.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {parentCouncil.gradeRepresentatives.map((gr) => (
              <div
                key={gr.grade}
                className="bg-oak-cream rounded-xl p-4 border border-oak-sand"
              >
                <h3 className="text-sm font-heading font-bold text-gray-900 mb-2">
                  {gr.grade}
                </h3>
                <div className="space-y-1">
                  {gr.reps.map((rep, i) => (
                    <p
                      key={i}
                      className={`text-sm ${
                        rep === "Vacant"
                          ? "text-gray-400 italic"
                          : "text-gray-600"
                      }`}
                    >
                      {rep}
                    </p>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      </> : <CouncilRosterSection council="bopc" />}

      {/* Events & Fundraising */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
            Events & Celebrations
          </h2>
          <p className="text-gray-600 mb-5">
            The Parent Council organizes beloved community events throughout the school year, funding, planning, and running them along with parent volunteers.
          </p>

          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {parentCouncil.events.map((event) => (
              <div
                key={event.name}
                className="bg-white rounded-xl p-6 border border-gray-100 hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-12 h-12 rounded-xl bg-oak-gold/20 flex items-center justify-center">
                    {event.name === "Harvest Festival" ? (
                      <TreePine className="w-6 h-6 text-oak-gold" />
                    ) : event.name === "Walk into Winter" ? (
                      <Star className="w-6 h-6 text-oak-gold" />
                    ) : (
                      <Sun className="w-6 h-6 text-oak-gold" />
                    )}
                  </div>
                  <h3 className="text-lg font-heading font-bold text-gray-900">
                    {event.name}
                  </h3>
                </div>
                <p className="text-sm text-gray-600 leading-relaxed">
                  {event.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seed Squad Garden Club */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid lg:grid-cols-5 gap-6 items-center">
            <div className="lg:col-span-3">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center">
                  <TreePine className="w-6 h-6 text-green-600" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">
                  Seed Squad Garden Club
                </h2>
              </div>
              <p className="text-gray-600 leading-relaxed mb-4">
                {parentCouncil.seedSquad.description}
              </p>
              <p className="text-gray-600 leading-relaxed mb-6">
                Our club provides a safe, supportive, and fun environment for students to grow, learn, and flourish — all while making new friends and unforgettable memories.
              </p>
              <div className="flex flex-wrap gap-4 mb-4">
                <div className="flex items-center gap-2 text-sm bg-green-50 text-green-700 px-4 py-2 rounded-full border border-green-200">
                  <Calendar className="w-4 h-4" />
                  {parentCouncil.seedSquad.schedule}
                </div>
              </div>
              <div>
                <h4 className="text-sm font-semibold text-gray-900 mb-2">Current Leaders</h4>
                <div className="flex flex-wrap gap-3">
                  {parentCouncil.seedSquad.leaders.map((leader) => (
                    <div key={leader.name} className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-7 h-7 rounded-full bg-green-100 text-green-700 flex items-center justify-center text-xs font-bold">
                        {leader.name.split(" ").map(n => n[0]).join("")}
                      </div>
                      {leader.name}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="lg:col-span-2">
              <img
                src="/images/school-garden.jpg"
                alt="Blue Oak Seed Squad Garden Club"
                className="w-full rounded-2xl shadow-lg"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Get Involved CTA */}
      <section className="py-6 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <Heart className="w-12 h-12 text-white/30 mx-auto mb-4" />
          <h2 className="text-2xl sm:text-3xl font-heading font-bold text-white mb-4">
            Get Involved!
          </h2>
          <p className="text-white/75 mb-5">
            Every Blue Oak parent is a member of the Parent Council. Join us at
            our next meeting to share ideas, volunteer for events, and help make
            our school community even stronger.
          </p>
          <a
            href={`mailto:${parentCouncil.contactEmail}`}
            className="inline-flex items-center gap-2 bg-white hover:bg-gray-50 text-oak-blue-dark font-semibold px-8 py-3.5 rounded-xl transition-all shadow-lg"
          >
            <Mail className="w-4 h-4" />
            Contact Us
          </a>
        </div>
      </section>
    </>
  );
}
