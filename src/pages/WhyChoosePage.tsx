import { Link } from "react-router-dom";
import { whyChoosePhotos } from "../data/galleryPhotos";
import { anniversaryChalkboard, encouragementChalkboard } from "../data/additionalSchoolPhotos";
import {
  ArrowRight, Sparkles, Brain, Puzzle, GraduationCap,
  Music, Brush, TreePine, Users, BookOpen, Shield, Star
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import Accordion from "../components/shared/Accordion";

const valueProps = [
  {
    icon: Sparkles,
    title: "Lifelong Learners",
    description: "Our students develop a genuine love of learning that goes far beyond test scores. Waldorf-inspired methods ignite curiosity and intrinsic motivation that lasts a lifetime.",
    color: "text-oak-gold",
    bg: "bg-amber-50",
  },
  {
    icon: Brain,
    title: "Critical Thinkers",
    description: "Through rich classroom discussions, main lesson books, and interdisciplinary studies, our students learn to analyze, question, and think independently from an early age.",
    color: "text-oak-blue",
    bg: "bg-blue-50",
  },
  {
    icon: Puzzle,
    title: "Creative Problem-Solvers",
    description: "Arts integration isn't decoration — it's how we teach. Students who learn through music, handwork, and visual arts develop the flexible thinking that solves real-world problems.",
    color: "text-oak-teal",
    bg: "bg-teal-50",
  },
];

const differentiators = [
  {
    icon: BookOpen,
    title: "Main Lesson Blocks",
    description: "Students dive deep into subjects for 3-4 week blocks, building mastery and connection rather than rushing from topic to topic.",
  },
  {
    icon: Users,
    title: "Looping Teachers",
    description: "Teachers stay with the same class through multiple grades, building deep relationships and understanding each child's unique strengths.",
  },
  {
    icon: Music,
    title: "Arts in Every Subject",
    description: "Music, painting, handwork, drama, and movement are woven into core academics — because creativity and rigor go hand in hand.",
  },
  {
    icon: TreePine,
    title: "Nature-Based Learning",
    description: "Gardening, nature study, and outdoor education help students connect academic concepts to the living world around them.",
  },
  {
    icon: Brush,
    title: "Practical Skills",
    description: "From knitting in first grade to woodworking in middle school, students develop coordination, patience, and pride in handmade work.",
  },
  {
    icon: Shield,
    title: "Free Public School",
    description: "As a public charter school, Blue Oak charges no tuition and is open to all students regardless of where they live.",
  },
];

const faqItems = [
  {
    question: "What grades does Blue Oak serve?",
    answer: "Blue Oak Charter School serves students in grades Kindergarten through 8th grade (K-8). We offer two kindergarten classes and one class per grade level for grades 1-8.",
  },
  {
    question: "How do I enroll my child?",
    answer: (
      <div className="space-y-3">
        <p>Enrollment at Blue Oak follows three simple steps:</p>
        <ol className="list-decimal list-inside space-y-2">
          <li><strong>Schedule a tour</strong> to visit our campus and see Waldorf education in action.</li>
          <li><strong>Learn about Waldorf</strong> by attending an information session or exploring our website.</li>
          <li><strong>Complete the Student Interest Form</strong> to begin the enrollment process.</li>
        </ol>
        <p>
          Contact our Student Services Coordinator / Registrar, Kellie Machi, at{" "}
          <a href="mailto:Kellie@blueoakcharterschool.org" className="text-oak-blue hover:underline">
            Kellie@blueoakcharterschool.org
          </a>{" "}
          or call (530) 879-7483 ext. 2037 with any enrollment questions.
        </p>
      </div>
    ),
  },
  {
    question: "Is there a lottery or waitlist?",
    answer: "If more students apply than there are openings in a given grade, enrollment is determined by random public lottery. Students not selected in the lottery are placed on a waitlist and offered enrollment as openings become available. Siblings of currently enrolled students receive enrollment priority.",
  },
  {
    question: "What special subjects are offered?",
    answer: (
      <div className="space-y-3">
        <p>In addition to core academics, Blue Oak students participate in a rich variety of specialty subjects:</p>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Handwork</strong> — knitting, crocheting, sewing, and fiber arts (grades 1-8)</li>
          <li><strong>Games & Movement</strong> — physical education through developmental games and activities</li>
          <li><strong>Strings & Music</strong> — recorder in the early grades, violin and viola from 4th grade, and music-making through choir and orchestra</li>
          <li><strong>Electives</strong> — middle school students choose from a variety of enrichment options</li>
        </ul>
      </div>
    ),
  },
  {
    question: "What are the kindergarten age requirements?",
    answer: (
      <div className="space-y-3">
        <p>Blue Oak offers both Transitional Kindergarten (TK) and Kindergarten:</p>
        <ul className="list-disc list-inside space-y-2">
          <li><strong>Transitional Kindergarten (TK):</strong> Children who turn 4 on or before September 1st of the current school year are eligible for TK.</li>
          <li><strong>Kindergarten:</strong> Children who turn 5 on or before September 1st of the current school year are eligible for Kindergarten.</li>
        </ul>
        <p>Many Blue Oak families choose two years of kindergarten — one year of TK followed by one year of Kindergarten — allowing children extra time for developmental readiness in our play-based program.</p>
      </div>
    ),
  },
  {
    question: "Can my child do two years of Kindergarten?",
    answer: "Yes! Many Blue Oak families choose a two-year kindergarten experience. Children may attend Transitional Kindergarten (TK) for their first year, then move into Kindergarten for a second year. This extended time in our play-based, nurturing environment gives children a strong foundation for the academic years ahead. Our kindergarten teachers can help you determine the best path for your child.",
  },
  {
    question: "What is Waldorf education?",
    answer: (
      <div className="space-y-3">
        <p>
          Waldorf education is a developmental approach to learning founded by Rudolf Steiner in 1919. It recognizes that 
          children learn best when their head (thinking), heart (feeling), and hands (doing) are all engaged in the 
          learning process.
        </p>
        <p>
          At Blue Oak, we adapt Waldorf principles for the public school setting. This means your child receives an 
          education that meets California academic standards while also being enriched with arts, music, handwork, 
          movement, and nature-based learning. Visit our{" "}
          <Link to="/academics/waldorf-education" className="text-oak-blue hover:underline">
            Waldorf Education page
          </Link>{" "}
          to learn more.
        </p>
      </div>
    ),
  },
  {
    question: "What is a charter school?",
    answer: "A charter school is an independently operated public school. Like traditional public schools, charter schools are free to attend, open to all students, and publicly funded. What makes them different is the freedom to design innovative educational programs. Blue Oak is authorized by Chico Unified School District (CUSD) and operates under a charter petition that outlines our educational approach, goals, and accountability measures.",
  },
  {
    question: "Can my child enroll mid-year?",
    answer: "Yes, Blue Oak accepts mid-year enrollment when openings are available in a grade level. If a grade is full, your child can be placed on the waitlist. Contact our Registrar for current availability.",
  },
  {
    question: "Does Blue Oak support students with IEP or 504 plans?",
    answer: "Absolutely. Blue Oak has a full special education team including resource teachers, a school psychologist, and a speech pathologist. We work closely with families to develop and implement Individualized Education Programs (IEPs) and 504 plans that support each student's unique needs within our Waldorf-inspired setting.",
  },
  {
    question: "What is Blue Oak's relationship with CUSD?",
    answer: "Blue Oak Charter School is authorized by Chico Unified School District (CUSD). This means CUSD oversees our charter petition and holds us accountable for academic and fiscal performance. While we operate independently with our own governance (the Charter Council), we maintain a collaborative relationship with the district.",
  },
  {
    question: "Do students need to live in Chico to attend?",
    answer: "No. Blue Oak is a school of choice with no attendance boundaries. Students from any location can apply to attend. Many of our families come from throughout Butte County and surrounding areas.",
  },
];

export default function WhyChoosePage() {
  return (
    <>
      <PageHeader
        title="Why Choose Blue Oak?"
        subtitle="Your child is not one-size-fits-all. Neither is their education."
        breadcrumbs={[
          { label: "About" },
          { label: "Why Choose Blue Oak?" },
        ]}
      />

      {/* Value Propositions */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              We Develop the Whole Child
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              At Blue Oak, education goes beyond academics. We nurture children who are curious, 
              compassionate, and confident — ready to thrive in any path they choose.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {valueProps.map((prop) => (
              <div
                key={prop.title}
                className="text-center p-10 rounded-2xl border border-gray-100 hover:border-transparent hover:shadow-xl hover:shadow-black/5 transition-all duration-300 hover:-translate-y-1"
              >
                <div className={`w-16 h-16 ${prop.bg} rounded-2xl flex items-center justify-center mx-auto mb-6`}>
                  <prop.icon className={`w-8 h-8 ${prop.color}`} />
                </div>
                <h3 className="text-2xl font-heading font-bold text-gray-900 mb-4">
                  {prop.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {prop.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* What Makes Blue Oak Different */}
      <section className="py-10 lg:py-14 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-10">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              What Makes Blue Oak Different
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              Every aspect of our program is designed to engage students deeply, 
              develop their unique gifts, and build lasting skills.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {differentiators.map((item) => (
              <div
                key={item.title}
                className="bg-white rounded-xl p-8 border border-gray-100 hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
              >
                <div className="w-10 h-10 bg-oak-blue/10 rounded-xl flex items-center justify-center mb-4">
                  <item.icon className="w-5 h-5 text-oak-blue" />
                </div>
                <h3 className="text-lg font-heading font-semibold text-gray-900 mb-2">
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

      {/* Photo Gallery */}
      <section className="py-12 lg:py-10 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4">
            {whyChoosePhotos.map((img, i) => (
              <div key={i} className="aspect-video rounded-xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300">
                <img src={img.src} alt={img.alt} style={{ objectPosition: img.position }} loading="lazy" decoding="async" className="w-full h-full object-cover hover:scale-105 motion-reduce:transform-none transition-transform duration-500" />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* School chalkboard artwork — full frames preserve the lettering. */}
      <section className="py-10 lg:py-14 bg-oak-cream border-y border-oak-sand" aria-labelledby="school-artwork-heading">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-8">
            <h2 id="school-artwork-heading" className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Encouragement on Every Wall
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Chalkboard art makes room for both shared celebrations and everyday reminders of belonging.
            </p>
          </div>
          <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-start">
            <figure className="bg-white rounded-xl overflow-hidden border border-oak-sand">
              <img
                src={anniversaryChalkboard.src}
                alt={anniversaryChalkboard.alt}
                width={anniversaryChalkboard.width}
                height={anniversaryChalkboard.height}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto"
              />
              <figcaption className="p-6">
                <h3 className="text-xl font-heading font-semibold text-gray-900 mb-2">From Our 25-Year Celebration</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  Artwork from a past school celebration honors reverence, courage, friendship, wisdom and compassion.
                </p>
              </figcaption>
            </figure>
            <figure className="bg-white rounded-xl overflow-hidden border border-oak-sand">
              <img
                src={encouragementChalkboard.src}
                alt={encouragementChalkboard.alt}
                width={encouragementChalkboard.width}
                height={encouragementChalkboard.height}
                loading="lazy"
                decoding="async"
                className="block w-full h-auto"
              />
              <figcaption className="p-6">
                <h3 className="text-xl font-heading font-semibold text-gray-900 mb-2">A Reminder for the School Day</h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  “Shine bright.” “Asking for help shows strength.” “Your feelings are valid.” Words of encouragement, written where students can see them.
                </p>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* 3-Step Enrollment CTA */}
      <section className="py-10 lg:py-14 bg-white border-y border-gray-100">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-heading font-bold text-gray-900 mb-3">
              Getting Started is Easy
            </h2>
            <p className="text-gray-600 text-lg">Three simple steps to join the Blue Oak community.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                icon: Star,
                title: "Schedule a Tour",
                desc: "Visit our campus, observe classrooms, and see Waldorf education in action.",
                link: "/enrollment/tours",
                linkText: "Book a Tour",
              },
              {
                step: "2",
                icon: BookOpen,
                title: "Learn About Waldorf",
                desc: "Discover how our approach nurtures the whole child — head, heart, and hands.",
                link: "/academics/waldorf-education",
                linkText: "Explore Waldorf",
              },
              {
                step: "3",
                icon: GraduationCap,
                title: "Enroll Your Child",
                desc: "Complete the Student Interest Form and begin the enrollment process.",
                link: "/enrollment/info",
                linkText: "Start Enrollment",
              },
            ].map((item) => (
              <div key={item.step} className="relative text-center">
                <div className="w-14 h-14 bg-oak-blue text-white rounded-full flex items-center justify-center mx-auto mb-5 text-xl font-bold shadow-lg shadow-oak-blue/20">
                  {item.step}
                </div>
                <h3 className="text-xl font-heading font-semibold text-gray-900 mb-3">{item.title}</h3>
                <p className="text-gray-600 mb-5">{item.desc}</p>
                <Link
                  to={item.link}
                  className="inline-flex items-center gap-1.5 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors text-sm"
                >
                  {item.linkText}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Frequently Asked Questions
            </h2>
            <p className="text-gray-600 text-lg">
              Answers to the most common questions from prospective families.
            </p>
          </div>

          <Accordion items={faqItems} />

          <div className="mt-10 text-center">
            <p className="text-gray-600 mb-4">Still have questions?</p>
            <Link
              to="/contact"
              className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors"
            >
              Contact us — we're happy to help
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-10 lg:py-14 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white mb-4">
            Ready to See the Difference?
          </h2>
          <p className="text-white/80 text-lg mb-10 max-w-xl mx-auto">
            Come visit Blue Oak and see what makes our school special. Schedule a campus tour today.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/enrollment/tours"
              className="inline-flex items-center justify-center gap-2 bg-oak-gold hover:bg-oak-gold/90 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              Schedule a Tour
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/enrollment/info"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20 backdrop-blur-sm"
            >
              Enrollment Info
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
