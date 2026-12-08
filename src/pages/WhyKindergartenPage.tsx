import { Link } from "react-router-dom";
import {
  ArrowRight, HandHeart, Users, TrendingUp, Search, 
  ClipboardList, UserPlus, TreePine, Palette, Music,
  Heart, Shield, Star, CheckCircle
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import Accordion from "../components/shared/Accordion";

const valueProps = [
  {
    icon: HandHeart,
    title: "Hands-On Learning",
    description: "Our kindergarteners learn by doing — baking bread, tending gardens, painting with watercolors, and building with natural materials. This experiential approach develops confident, capable learners who understand the world through direct experience.",
    color: "bg-rose-50 border-rose-100",
    iconColor: "bg-rose-100 text-rose-600",
  },
  {
    icon: Users,
    title: "Small Class, Focused Attention",
    description: "With a maximum of 20 students per class, every child is seen and known. Our experienced kindergarten teachers create an environment where each child can develop at their own pace, with individualized attention and care.",
    color: "bg-sky-50 border-sky-100",
    iconColor: "bg-sky-100 text-sky-600",
  },
  {
    icon: TrendingUp,
    title: "Set Up for Success",
    description: "Research shows that children who develop strong social-emotional skills, creativity, and a love of learning in the early years outperform peers academically in later grades. Blue Oak kindergarteners enter first grade confident, curious, and ready to thrive.",
    color: "bg-emerald-50 border-emerald-100",
    iconColor: "bg-emerald-100 text-emerald-600",
  },
];

const whyDifferent = [
  {
    icon: TreePine,
    title: "Play-Based, Not Worksheet-Based",
    description: "While many kindergartens push academic drills, Blue Oak honors the way young children actually learn best — through imaginative play, hands-on activities, and joyful exploration.",
  },
  {
    icon: Palette,
    title: "Arts Integration from Day One",
    description: "Watercolor painting, beeswax modeling, singing, and movement aren't extras — they're woven into every day. The arts develop creativity, fine motor skills, and emotional expression.",
  },
  {
    icon: Heart,
    title: "Social-Emotional Foundation",
    description: "We prioritize kindness, cooperation, and emotional resilience. Circle time, collaborative play, and conflict resolution build the social skills children need for life.",
  },
  {
    icon: Music,
    title: "Rhythm and Routine",
    description: "Predictable daily, weekly, and seasonal rhythms give children security and help them develop self-regulation. Children thrive when they know what to expect.",
  },
  {
    icon: Shield,
    title: "Screen-Free Environment",
    description: "Our kindergarten is completely screen-free, giving children the gift of real-world engagement, face-to-face interaction, and the development of a rich inner life.",
  },
  {
    icon: Star,
    title: "Two-Year Option",
    description: "Many families choose two years of kindergarten, giving children a longer, gentler foundation. This is a hallmark of Waldorf education, and parents consistently report its lasting benefits.",
  },
];

const enrollmentSteps = [
  {
    step: 1,
    icon: Search,
    title: "Schedule a Tour",
    description: "Visit our kindergarten classrooms and meet our teachers. See the Waldorf-inspired environment and feel the warmth of our community.",
    link: "/enrollment/tours",
    color: "bg-oak-blue",
  },
  {
    step: 2,
    icon: ClipboardList,
    title: "Learn About Waldorf",
    description: "Explore our Waldorf education page to understand our unique approach to teaching the whole child through head, heart, and hands.",
    link: "/academics/waldorf-education",
    color: "bg-oak-teal",
  },
  {
    step: 3,
    icon: UserPlus,
    title: "Enroll Your Child",
    description: "Submit a Student Interest Form to get started. Our registrar will guide you through the enrollment process.",
    link: "/enrollment/info",
    color: "bg-oak-green",
  },
];

const faqItems = [
  {
    question: "How do I enroll my child in kindergarten?",
    answer: "Start by scheduling a campus tour. Then submit a Student Interest Form. Our Student Services Coordinator / Registrar, Kellie Machi, will contact you with next steps when a spot is available. Contact her at Kellie@blueoakcharterschool.org or (530) 879-7483 ext. 2037.",
  },
  {
    question: "What are the age requirements?",
    answer: (
      <div className="space-y-3">
        <p>California state age requirements apply:</p>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Transitional Kindergarten (TK):</strong> Children who turn 4 on or before September 1st of the current school year are eligible for TK.</li>
          <li><strong>Kindergarten:</strong> Children who turn 5 on or before September 1st of the current school year are eligible for Kindergarten.</li>
        </ul>
      </div>
    ),
  },
  {
    question: "Can my child attend two years of kindergarten?",
    answer: "Yes — and we encourage families to consider it. Two years of kindergarten is a hallmark of Waldorf-inspired education. The extra year allows children to deepen their social skills, strengthen fine and gross motor development, and build the emotional resilience they need for the grades. Our teachers can help you decide if this is right for your child.",
  },
  {
    question: "Is there a lottery for kindergarten?",
    answer: "If we receive more interest forms than available kindergarten spots, we hold a public lottery. Siblings of currently enrolled students and children of Blue Oak employees receive preference. Students not placed are added to a waitlist.",
  },
  {
    question: "Is there an aftercare program?",
    answer: "Yes! Our KinderCare program runs from 12:30 PM to 4:15 PM and extends the kindergarten day with continued Waldorf-inspired activities, creative play, outdoor time, rest, and a nutritious afternoon snack. Contact the front office for availability.",
  },
  {
    question: "When will my child learn to read?",
    answer: "Formal reading instruction begins in first grade at Blue Oak. In kindergarten, we lay a rich foundation for literacy through storytelling, songs, poems, and extensive oral language development. Research shows that children who develop strong listening skills and imaginative capacity become more confident, capable readers when formal instruction begins.",
  },
  {
    question: "What meals are provided?",
    answer: "Kindergarteners enjoy a daily snack prepared as part of the class rhythm — often bread they've helped bake, seasonal fruits, or simple wholesome foods. Children help with food preparation, table setting, and cleanup. Families send a healthy lunch for the morning session.",
  },
  {
    question: "How is Blue Oak kindergarten different from other schools?",
    answer: "Blue Oak kindergarten is play-based and screen-free, focused on developing the whole child through arts, nature, rhythm, and imaginative play. Rather than worksheets and academic drills, we build strong foundations through hands-on experience. Our small class size (max 20 students), experienced teachers, and warm community set us apart. And it's completely free as a public charter school.",
  },
];

export default function WhyKindergartenPage() {
  return (
    <>
      <PageHeader
        title="Why Choose Blue Oak Kindergarten?"
        subtitle="An easy choice for parents who want a nurturing, hands-on start for their child"
        breadcrumbs={[
          { label: "Academics", href: "/academics/waldorf-education" },
          { label: "Why Blue Oak Kindergarten?" },
        ]}
      />

      {/* Value Propositions */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              The Blue Oak Difference
            </h2>
            <p className="text-lg text-gray-600">
              Every child deserves a kindergarten experience that honors who they are and nurtures who they're becoming.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {valueProps.map((prop, i) => (
              <div key={i} className={`rounded-2xl p-8 border ${prop.color} flex flex-col`}>
                <div className={`w-14 h-14 ${prop.iconColor} rounded-xl flex items-center justify-center mb-6`}>
                  <prop.icon className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {prop.title}
                </h3>
                <p className="text-gray-600 leading-relaxed flex-1">
                  {prop.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Free Public School Callout */}
      <section className="py-8 bg-oak-green/5 border-y border-oak-green/10">
        <div className="max-w-4xl mx-auto px-6 flex items-center justify-center gap-4">
          <CheckCircle className="w-7 h-7 text-oak-green flex-shrink-0" />
          <p className="text-lg text-gray-800 text-center">
            <strong>Blue Oak is a free public charter school.</strong> No tuition. No entrance exams. No attendance boundaries. Open to every family.
          </p>
        </div>
      </section>

      {/* What Makes Us Different */}
      <section className="py-10 lg:py-14 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              What Makes Us Different
            </h2>
            <p className="text-lg text-gray-600">
              Blue Oak kindergarten isn't just different — it's designed around how young children actually learn and grow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {whyDifferent.map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-7 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-oak-teal/10 rounded-xl flex items-center justify-center mb-5">
                  <item.icon className="w-6 h-6 text-oak-teal" />
                </div>
                <h3 className="text-lg font-heading font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Enrollment Steps */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Getting Started Is Easy
            </h2>
            <p className="text-lg text-gray-600">
              Three simple steps to join the Blue Oak kindergarten community.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {enrollmentSteps.map((step) => (
              <div key={step.step} className="relative flex flex-col items-center text-center">
                {step.step < 3 && (
                  <div className="hidden md:block absolute top-8 left-[calc(50%+48px)] w-[calc(100%-96px)] h-0.5 bg-gray-200 z-0" />
                )}
                <div className={`w-16 h-16 ${step.color} rounded-2xl flex items-center justify-center mb-6 relative z-10 shadow-md`}>
                  <step.icon className="w-8 h-8 text-white" />
                </div>
                <div className="text-sm font-bold text-gray-400 uppercase tracking-wider mb-2">
                  Step {step.step}
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {step.title}
                </h3>
                <p className="text-gray-600 mb-4 flex-1">
                  {step.description}
                </p>
                <Link
                  to={step.link}
                  className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors"
                >
                  Learn More
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-10 lg:py-14 bg-oak-cream">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Kindergarten FAQs
            </h2>
            <p className="text-lg text-gray-600">
              Common questions from families exploring kindergarten at Blue Oak.
            </p>
          </div>
          <Accordion items={faqItems} />
        </div>
      </section>

      {/* CTA */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-white mb-4">
            Ready to Visit?
          </h2>
          <p className="text-white/75 text-lg mb-8">
            Come see our kindergarten classrooms and feel the warmth of the Blue Oak community.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/enrollment/tours"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-oak-blue font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Schedule a Tour
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/academics/kindergarten"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20"
            >
              Kindergarten Program Details
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
