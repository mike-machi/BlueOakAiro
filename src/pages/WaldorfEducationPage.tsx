import { Link } from "react-router-dom";
import { supportingPhotos } from "../data/galleryPhotos";
import {
  ArrowRight, BookOpen, Palette, TreePine, Music,
  Scissors, Eye, Globe, GraduationCap, Footprints,
  UtensilsCrossed, Sun, Lightbulb, Brain, Target, Heart, Repeat
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const corePractices = [
  {
    icon: BookOpen,
    title: "Main Lesson",
    description: "Each morning, students engage in a 2-hour main lesson block focused on a single subject for 3-4 weeks. This deep-dive approach — rather than switching subjects every 45 minutes — allows students to build genuine understanding and create beautiful main lesson books that serve as their own personalized textbooks.",
  },
  {
    icon: Repeat,
    title: "Looping",
    description: "At Blue Oak, classroom teachers stay with the same group of students through multiple grade levels. This \"looping\" model lets teachers develop deep knowledge of each child's strengths, challenges, and learning style — building trust and continuity that simply isn't possible when students switch teachers every year.",
  },
  {
    icon: Sun,
    title: "Classroom Environment",
    description: "Our classrooms use natural materials, soft colors, and intentional design to create warm, inviting spaces that support focus and imagination. You won't find fluorescent-lit rooms with rows of desks — instead, you'll see nature tables, student artwork, beeswax crayons, and spaces that feel like home.",
  },
  {
    icon: Globe,
    title: "Field Trips & Expeditions",
    description: "Starting in 3rd grade, students go on overnight field trips that connect classroom learning to the wider world. These trips grow in scope through middle school, giving students real-world experiences that deepen their understanding of geography, ecology, history, and community.",
  },
];

const artsFocus = [
  {
    icon: Palette,
    title: "Art as a Teaching Tool",
    description: "Visual arts aren't confined to art class — they're integrated into every subject. Students illustrate their main lesson books with detailed drawings, paint watercolors that explore color theory and emotional expression, and create artwork that reinforces academic concepts.",
  },
  {
    icon: Music,
    title: "Musical Arts",
    description: "Every student at Blue Oak studies music. Singing, pentatonic flutes, and recorder build a musical foundation in the early grades, with violin or viola beginning in 4th grade. Students continue making music together through choir and orchestra, developing discipline, collaboration, and a lifelong appreciation for music.",
  },
  {
    icon: Footprints,
    title: "Movement & Games",
    description: "Physical education at Blue Oak goes beyond traditional PE. Our Games program uses developmental movement activities, circle games, and cooperative challenges that support coordination, spatial awareness, and social skills — all while keeping students active and joyful.",
  },
  {
    icon: Scissors,
    title: "Practical Arts & Handwork",
    description: "From knitting in 1st grade to sewing, crocheting, cross-stitch, woodworking, and fiber arts, handwork develops fine motor skills, patience, mathematical thinking, and the satisfaction of creating something with one's own hands. These aren't electives — they're core to our curriculum.",
  },
];

const developmentalApproach = [
  {
    icon: Eye,
    title: "Teaching Reading",
    description: "In the Waldorf tradition, literacy develops through oral storytelling first. In the early grades, children experience rich fairy tales, myths, and stories told aloud by their teacher. Letters emerge from pictures, words from stories. This approach builds a deep love of language and strong comprehension before formal reading instruction, resulting in confident, enthusiastic readers.",
  },
  {
    icon: TreePine,
    title: "Respect for Nature",
    description: "Our curriculum weaves environmental awareness throughout every grade. From kindergarten gardening to middle school ecology studies, students develop a living relationship with the natural world. Seasonal festivals mark the turning of the year, connecting academic learning to the rhythms of nature and building responsible environmental stewardship.",
  },
  {
    icon: UtensilsCrossed,
    title: "Nutrition Program",
    description: "Blue Oak is developing a nutrition program that connects food to the curriculum. Students learn about healthy eating, seasonal cooking, and food sourcing — extending the connection between the garden, the kitchen, and the classroom.",
  },
];

const learningCapabilities = [
  {
    icon: Lightbulb,
    title: "Multiple Literacies",
    description: "Students develop fluency across many forms of expression — written, oral, artistic, musical, mathematical, and digital — preparing them to communicate and create in a complex world.",
  },
  {
    icon: Brain,
    title: "Creativity & Innovation",
    description: "Arts integration, open-ended projects, and hands-on learning develop the creative confidence and flexible thinking that innovation demands.",
  },
  {
    icon: Target,
    title: "Critical Thinking & Problem Solving",
    description: "Through Socratic discussion, main lesson depth, and real-world applications, students learn to analyze, question, evaluate, and solve — not just memorize.",
  },
  {
    icon: Heart,
    title: "Responsibility & Habits of Mind",
    description: "Our program cultivates perseverance, self-regulation, empathy, and ethical thinking — the character strengths that underpin academic and life success.",
  },
  {
    icon: GraduationCap,
    title: "Lifelong Learning",
    description: "By preserving and nurturing children's natural curiosity, Blue Oak graduates leave with a genuine love of learning that carries them through high school, college, and beyond.",
  },
];

export default function WaldorfEducationPage() {
  return (
    <>
      <PageHeader
        title="Waldorf Education at Blue Oak"
        subtitle="Educating the whole child: head, heart, and hands"
        breadcrumbs={[
          { label: "Academics" },
          { label: "Waldorf Education" },
        ]}
      />

      {/* Introduction */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-6">
              A Time-Tested Approach for Modern Learners
            </h2>
            <p className="text-lg text-gray-600 leading-relaxed">
              Waldorf education was founded by Rudolf Steiner in 1919 with a revolutionary idea: that education should 
              develop the whole human being — intellectual, emotional, physical, and creative capacities working together. 
              Over a century later, with more than 1,100 Waldorf schools worldwide, this approach has proven its power to 
              create engaged, capable, and compassionate learners.
            </p>
          </div>

          <div className="bg-gradient-to-br from-oak-blue/5 to-oak-teal/5 rounded-2xl p-8 lg:p-10 border border-oak-blue/10">
            <p className="text-lg text-gray-700 leading-relaxed text-center font-heading italic">
              At Blue Oak, we bring Waldorf principles to the public school setting — combining creative, 
              developmentally-appropriate teaching methods with California academic standards. The result is a 
              rigorous, joyful education that prepares students not just for tests, but for life.
            </p>
          </div>
        </div>
      </section>

      {/* Core Practices */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-6">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              How We Teach
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              Our classroom practices are designed around how children actually learn best — through depth, 
              relationship, beauty, and engagement.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {corePractices.map((practice) => (
              <div
                key={practice.title}
                className="bg-white rounded-2xl p-8 border border-gray-100 hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center flex-shrink-0">
                    <practice.icon className="w-6 h-6 text-oak-blue" />
                  </div>
                  <div>
                    <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                      {practice.title}
                    </h3>
                    <p className="text-gray-600 leading-relaxed">
                      {practice.description}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Arts Integration */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-6">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Arts at the Heart of Learning
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              At Blue Oak, the arts aren't extras — they're essential. Music, visual arts, handwork, and 
              movement are integrated into every aspect of the curriculum, deepening understanding and 
              engaging every learner.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {artsFocus.map((art) => (
              <div
                key={art.title}
                className="group p-8 rounded-2xl border border-gray-100 hover:border-oak-teal/20 hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-oak-teal/10 rounded-xl flex items-center justify-center mb-5 group-hover:bg-oak-teal/15 transition-colors">
                  <art.icon className="w-6 h-6 text-oak-teal" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {art.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {art.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Music Progression Visual */}
      <section className="py-6 bg-oak-warm border-y border-oak-sand">
        <div className="max-w-5xl mx-auto px-6">
          <h3 className="text-center text-lg font-heading font-semibold text-gray-900 mb-5">Musical Journey at Blue Oak</h3>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-0">
            {[
              { grade: "K-2", instrument: "Singing & Pentatonic Flutes", emoji: "🎵" },
              { grade: "2-3", instrument: "Recorder", emoji: "🪈" },
              { grade: "4-5", instrument: "Violin & Viola", emoji: "🎻" },
              { grade: "6-8", instrument: "Strings & Music: Choir & Orchestra", emoji: "🎶" },
            ].map((stage, i) => (
              <div key={stage.grade} className="flex items-center">
                <div className="text-center px-6 py-4 bg-white rounded-xl shadow-sm border border-gray-100 min-w-[160px]">
                  <div className="text-2xl mb-1">{stage.emoji}</div>
                  <div className="text-sm font-bold text-oak-blue">{stage.grade}</div>
                  <div className="text-xs text-gray-600 mt-1">{stage.instrument}</div>
                </div>
                {i < 3 && (
                  <ArrowRight className="w-5 h-5 text-gray-300 mx-2 flex-shrink-0 hidden sm:block" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Developmental Approach */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-6">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Developmentally Appropriate
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              We meet children where they are, honoring the natural stages of growth with a curriculum 
              designed to match each developmental phase.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {developmentalApproach.map((item) => (
              <div
                key={item.title}
                className="p-8 rounded-2xl border border-gray-100 hover:shadow-lg hover:shadow-black/5 transition-all duration-300"
              >
                <div className="w-12 h-12 bg-oak-green/10 rounded-xl flex items-center justify-center mb-5">
                  <item.icon className="w-6 h-6 text-oak-green" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed text-sm">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Our Programs */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Our Programs
            </h2>
            <p className="text-lg text-gray-600 section-subtitle">
              Waldorf-inspired education designed for every stage from kindergarten through 8th grade.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              to="/academics/kindergarten"
              className="group bg-white rounded-2xl p-8 border border-gray-100 hover:border-oak-blue/20 hover:shadow-xl hover:shadow-black/5 transition-all duration-300 hover:-translate-y-1"
            >
              <div className="text-4xl mb-4">🌱</div>
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-2 group-hover:text-oak-blue transition-colors">
                TK & Kindergarten
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                A gentle, play-based entry into school life. Our kindergarten nurtures imagination, social 
                skills, and readiness through rhythm, story, and nature.
              </p>
              <span className="inline-flex items-center gap-1.5 text-oak-blue font-semibold text-sm group-hover:gap-2 transition-all">
                Learn More <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <div className="text-4xl mb-4">📚</div>
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">
                Grades 1-5
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                The grade school years build academic foundations through main lesson blocks, 
                arts integration, and the looping teacher model. Each grade has a rich thematic curriculum.
              </p>
              <span className="text-gray-400 text-sm font-medium">
                Page coming soon
              </span>
            </div>

            <div className="bg-white rounded-2xl p-8 border border-gray-100">
              <div className="text-4xl mb-4">🎓</div>
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-2">
                Middle School (6-8)
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                Middle school expands into electives, deeper academics, service learning, and 
                independent projects that prepare students for high school and beyond.
              </p>
              <span className="text-gray-400 text-sm font-medium">
                Page coming soon
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* How Learning Best Occurs */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-6">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              How Learning Best Occurs
            </h2>
            <p className="text-lg text-gray-600">
              Blue Oak's approach develops the capabilities that matter most in the 21st century — 
              not just content knowledge, but the thinking, creating, and being that prepare students for a complex world.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {learningCapabilities.map((cap, i) => {
              const colors = [
                "border-l-amber-400",
                "border-l-oak-blue",
                "border-l-oak-teal",
                "border-l-rose-400",
                "border-l-oak-green",
              ];
              return (
                <div
                  key={cap.title}
                  className={`bg-white rounded-xl p-6 border border-gray-100 border-l-4 ${colors[i % colors.length]} hover:shadow-lg hover:shadow-black/5 transition-all duration-300`}
                >
                  <div className="flex items-center gap-3 mb-3">
                    <cap.icon className="w-5 h-5 text-gray-700" />
                    <h3 className="text-base font-heading font-bold text-gray-900">{cap.title}</h3>
                  </div>
                  <p className="text-gray-600 text-sm leading-relaxed">
                    {cap.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Waldorf History */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-4xl mx-auto px-6">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-6 text-center">
            The Waldorf Tradition
          </h2>
          <div className="space-y-6 text-gray-600 leading-relaxed">
            <p>
              The first Waldorf school was founded by Rudolf Steiner in Stuttgart, Germany in 1919, originally 
              for the children of workers at the Waldorf-Astoria cigarette factory. Steiner's vision was radical 
              for its time: an education that developed the full human being — not just the intellect, but also 
              the emotional life and practical will.
            </p>
            <p>
              Today, Waldorf education has grown into the world's largest independent school movement, with over 
              1,100 schools in more than 80 countries. In the United States, public Waldorf-inspired schools like 
              Blue Oak bring this proven approach to families who might not otherwise have access, adapting the 
              curriculum to meet state standards while preserving the creative, developmental heart of Waldorf pedagogy.
            </p>
            <p>
              The Alliance for Public Waldorf Education supports schools like Blue Oak in maintaining the integrity 
              of Waldorf principles within the public school framework. Blue Oak is a proud member of this network, 
              along with the California Charter School Association and the Charter School Development Center.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap justify-center gap-6">
            <a
              href="https://www.waldorfeducation.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white text-gray-700 hover:text-oak-blue px-6 py-3 rounded-xl border border-gray-200 hover:border-oak-blue/20 hover:shadow-md transition-all text-sm font-medium"
            >
              Alliance for Public Waldorf Education
              <ArrowRight className="w-4 h-4" />
            </a>
            <a
              href="https://www.waldorf-100.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 bg-white text-gray-700 hover:text-oak-blue px-6 py-3 rounded-xl border border-gray-200 hover:border-oak-blue/20 hover:shadow-md transition-all text-sm font-medium"
            >
              Waldorf 100 — Global Movement
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </section>

      <section className="py-10 bg-oak-cream border-y border-oak-sand" aria-labelledby="lesson-books-heading">
        <div className="max-w-7xl mx-auto px-6">
          <h2 id="lesson-books-heading" className="text-3xl font-heading font-bold text-gray-900 text-center mb-3">Learning, in Their Own Hands</h2>
          <p className="text-gray-600 text-center section-subtitle mb-8">A look inside student main-lesson books, where writing and illustration bring learning together.</p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {supportingPhotos.map((photo) => (
              <figure key={photo.src} className="bg-white rounded-xl overflow-hidden border border-oak-sand">
                <img src={photo.src} alt={photo.alt} loading="lazy" decoding="async" className="w-full h-80 object-contain p-3" />
                <figcaption className="px-4 pb-4 text-sm text-gray-600">{photo.alt}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* Quote / Inspiration */}
      <section className="py-6 lg:py-8 bg-white border-y border-gray-100">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <div className="flex justify-center mb-6">
            <img src="/images/oak-leaf-hires.png" alt="" className="w-10 h-10 object-contain opacity-60" aria-hidden="true" />
          </div>
          <blockquote className="text-2xl sm:text-3xl font-heading text-gray-800 italic leading-relaxed mb-4">
            "Our highest endeavor must be to develop free human beings who are able of themselves to impart 
            purpose and direction to their lives."
          </blockquote>
          <cite className="text-gray-500 font-medium not-italic">— Rudolf Steiner</cite>
          <div className="flex justify-center mt-8">
            <img src="/images/oak-leaf-hires.png" alt="" className="w-48 object-contain opacity-40" aria-hidden="true" />
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-6 lg:py-8 bg-gradient-to-br from-oak-teal-dark via-oak-teal to-oak-blue">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-white mb-4">
            See Waldorf Education in Action
          </h2>
          <p className="text-white/80 text-lg mb-6 max-w-xl mx-auto">
            The best way to understand what Waldorf education looks like at Blue Oak is to visit our campus 
            and observe our classrooms firsthand.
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
              to="/academics/kindergarten"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20 backdrop-blur-sm"
            >
              Explore Kindergarten
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
