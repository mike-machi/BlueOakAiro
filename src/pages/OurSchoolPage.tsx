import { Link } from "react-router-dom";
import {
  Eye, Target, Star, BookOpen, Users, Heart, Palette, 
  Globe, TreePine, Music, Lightbulb, ArrowRight, Award
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import SchoolVerse from "../components/shared/SchoolVerse";
import ContentSection from "../components/shared/ContentSection";

const goals = [
  "Support each child's academic, social, emotional, and physical development according to the developmental stage of the child",
  "Meet and exceed California Common Core standards through the use of developmentally appropriate, arts-integrated, experiential teaching strategies",
  "Instill an attitude of good citizenship, respect for others, and community responsibility",
  "Foster aesthetic appreciation and creative self-expression through the arts: music, visual arts, drama, dance/movement, and handwork/practical arts",
  "Support healthy social and emotional development and foster respect for each child as an individual",
  "Develop a love and knowledge of the natural world through a rich curriculum of gardening, nature study, and natural science",
  "Meet the needs of all learners, including students with a range of special needs",
  "Strengthen the school community by encouraging a culture of personal responsibility, effective communication, and mutual respect among all stakeholders",
  "Be responsible stewards of the environment, demonstrating respectful awareness of and connectedness to the natural world and teaching our children to do the same",
];

const historyMilestones = [
  { year: "1998", event: "Community members begin exploring the idea of a Waldorf-inspired public school in Chico" },
  { year: "2001", event: "Blue Oak opens its doors with a single kindergarten class" },
  { year: "2002-2009", event: "School grows one grade level per year, adding a new class each fall" },
  { year: "2010", event: "First 8th grade graduating class completes K-8 at Blue Oak" },
  { year: "2018", event: "Charter renewed with Chico Unified School District through 2023" },
  { year: "Today", event: "Blue Oak serves over 250 students K-8 with a dedicated faculty and vibrant community" },
];

export default function OurSchoolPage() {
  return (
    <>
      <PageHeader
        title="Our School"
        subtitle="Nurturing the whole child through Waldorf-inspired education since 2001"
        breadcrumbs={[
          { label: "About" },
          { label: "Our School" },
        ]}
      />

      {/* Logo band */}
      <section className="py-8 lg:py-10 bg-oak-cream border-b border-oak-sand">
        <div className="max-w-3xl mx-auto px-6 flex justify-center">
          <img
            src="/images/bocs-logo-color.png"
            alt="Blue Oak School — A Waldorf-Inspired Public Charter (K-8)"
            className="w-full max-w-md h-auto object-contain"
          />
        </div>
      </section>

      {/* Vision & Mission */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* Vision */}
            <div className="bg-gradient-to-br from-oak-blue/5 to-oak-teal/5 rounded-2xl p-8 lg:p-10 border border-oak-blue/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center">
                  <Eye className="w-6 h-6 text-oak-blue" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">Our Vision</h2>
              </div>
              <p className="text-xl sm:text-2xl font-heading text-gray-800 italic leading-relaxed">
                "To be a model for the successful education of the whole child."
              </p>
            </div>

            {/* Mission */}
            <div className="bg-gradient-to-br from-oak-gold/5 to-amber-50 rounded-2xl p-8 lg:p-10 border border-oak-gold/10">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-oak-gold/10 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-oak-gold" />
                </div>
                <h2 className="text-2xl font-heading font-bold text-gray-900">Our Mission</h2>
              </div>
              <p className="text-xl sm:text-2xl font-heading text-gray-800 italic leading-relaxed">
                "To nurture and deepen each child's academic and creative capacities using methods inspired by Waldorf education in a public school setting."
              </p>
            </div>
          </div>
        </div>
      </section>

      <SchoolVerse />

      {/* Our Goals */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">Our Goals</h2>
            <p className="text-lg text-gray-600">
              Everything we do at Blue Oak is guided by these commitments to our students and community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {goals.map((goal, i) => {
              const icons = [Heart, BookOpen, Users, Palette, Heart, TreePine, Star, Globe, Lightbulb];
              const colors = [
                "text-rose-500 bg-rose-50",
                "text-oak-blue bg-blue-50",
                "text-oak-teal bg-teal-50",
                "text-purple-500 bg-purple-50",
                "text-amber-500 bg-amber-50",
                "text-oak-green bg-green-50",
                "text-sky-500 bg-sky-50",
                "text-indigo-500 bg-indigo-50",
                "text-emerald-500 bg-emerald-50",
              ];
              const Icon = icons[i % icons.length];
              const [textColor, bgColor] = colors[i % colors.length].split(" ");

              return (
                <div key={i} className="flex items-start gap-4 p-6 rounded-xl border border-gray-100 hover:border-transparent hover:shadow-lg hover:shadow-black/5 transition-all duration-300">
                  <div className={`w-9 h-9 ${bgColor} rounded-lg flex items-center justify-center flex-shrink-0`}>
                    <Icon className={`w-4.5 h-4.5 ${textColor}`} />
                  </div>
                  <p className="text-gray-700 text-sm leading-relaxed">{goal}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* School Virtues */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-4xl mx-auto px-6 text-center">
          <h2 className="text-2xl font-heading font-bold text-gray-900 mb-6">Our School Virtues</h2>
          <img
            src="/images/school-virtues.jpg"
            alt="Blue Oak Charter School virtues"
            className="w-full max-w-2xl mx-auto rounded-2xl shadow-lg border border-oak-sand"
          />
        </div>
      </section>

      {/* History */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8">
            {/* History text */}
            <div>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-6">
                Our History
              </h2>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  Blue Oak Charter School was born from a community vision. In 1998, a group of dedicated parents and educators 
                  in Chico began exploring the idea of bringing Waldorf-inspired education to the public school system. After 
                  years of planning, community meetings, and collaboration with Chico Unified School District, Blue Oak opened 
                  its doors in 2001 with a single kindergarten class.
                </p>
                <p>
                  Each year, the school added a new grade level, growing alongside its founding students. By 2010, Blue Oak 
                  celebrated its first 8th grade graduating class — students who had been with the school since its earliest days, 
                  experiencing the full arc of Waldorf-inspired education from kindergarten through middle school.
                </p>
                <p>
                  Over more than 20 years, Blue Oak has become a cornerstone of the Chico community, proving that 
                  Waldorf methods can thrive within the public school framework. Today, the school serves over 250 students 
                  across two kindergarten classes and grades 1-8, with a dedicated faculty committed to educating the whole child.
                </p>
              </div>
            </div>

            {/* Timeline */}
            <div>
              <div className="relative pl-8 border-l-2 border-oak-blue/20 space-y-5">
                {historyMilestones.map((milestone, i) => (
                  <div key={i} className="relative">
                    <div className="absolute -left-[41px] w-4 h-4 rounded-full bg-oak-blue border-4 border-white" />
                    <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100">
                      <span className="text-sm font-bold text-oak-blue uppercase tracking-wide">{milestone.year}</span>
                      <p className="text-gray-700 mt-1">{milestone.event}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What is a Charter School / Waldorf Education */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-gradient-to-br from-blue-50 to-white rounded-2xl p-8 lg:p-10 border border-blue-100">
              <ContentSection
                icon={Award}
                iconColor="text-oak-blue"
                iconBg="bg-oak-blue/10"
                title="What is a Charter School?"
              >
                <p>
                  Charter schools are independently operated public schools that have the freedom to design 
                  innovative educational programs. Like all public schools, charter schools are free to attend, 
                  open to all students, and publicly funded.
                </p>
                <p>
                  Blue Oak is authorized by the Chico Unified School District (CUSD), which means we operate 
                  under a charter petition that outlines our educational program, goals, and accountability measures. 
                  Our charter is periodically renewed based on our academic performance and fiscal responsibility.
                </p>
                <p className="pt-2">
                  <a
                    href="https://www.ccsa.org/advocacy/what-is-a-charter-school"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors"
                  >
                    Learn more about charter schools
                    <ArrowRight className="w-4 h-4" />
                  </a>
                </p>
              </ContentSection>
            </div>

            <div className="bg-gradient-to-br from-teal-50 to-white rounded-2xl p-8 lg:p-10 border border-teal-100">
              <ContentSection
                icon={Music}
                iconColor="text-oak-teal"
                iconBg="bg-oak-teal/10"
                title="What is Waldorf Education?"
              >
                <p>
                  Waldorf education is a developmental approach to learning that integrates the arts, academics, 
                  and practical skills into a cohesive curriculum. Founded by Rudolf Steiner in 1919, the Waldorf 
                  method recognizes that children learn best when head, heart, and hands are engaged together.
                </p>
                <p>
                  At Blue Oak, we adapt Waldorf principles for the public school setting, blending creative 
                  teaching methods with California academic standards. This means your child receives a rigorous 
                  education enriched with music, visual arts, handwork, movement, and nature-based learning.
                </p>
                <p className="pt-2">
                  <Link
                    to="/academics/waldorf-education"
                    className="inline-flex items-center gap-1.5 text-oak-teal font-semibold hover:text-oak-teal-dark transition-colors"
                  >
                    Explore our Waldorf approach
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </p>
              </ContentSection>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-6 lg:py-8 bg-oak-cream border-t border-oak-sand">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-gray-900 mb-4">
            Come See Blue Oak for Yourself
          </h2>
          <p className="text-gray-600 text-lg mb-5">
            The best way to understand Blue Oak is to visit our campus. Schedule a tour and see our classrooms, 
            meet our teachers, and experience the Blue Oak community firsthand.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/enrollment/tours"
              className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Schedule a Tour
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/about/why-choose"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg border border-gray-200"
            >
              Why Choose Blue Oak?
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
