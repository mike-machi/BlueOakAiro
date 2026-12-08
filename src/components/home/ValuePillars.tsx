import { Heart, Lightbulb, Users, Palette, TreePine, BookOpen } from "lucide-react";

const pillars = [
  {
    icon: Heart,
    title: "Child-Centered",
    description: "Every lesson is designed with the developmental stage of the child in mind, nurturing emotional, social, and intellectual growth together.",
    color: "text-rose-500",
    bg: "bg-rose-50",
  },
  {
    icon: Palette,
    title: "Arts-Integrated",
    description: "Music, handwork, painting, and movement aren't extras — they're woven into every subject, deepening understanding through creative expression.",
    color: "text-oak-blue",
    bg: "bg-blue-50",
  },
  {
    icon: TreePine,
    title: "Nature-Connected",
    description: "Our students learn through direct experience with the natural world, building a lifelong connection to the environment and their community.",
    color: "text-oak-green",
    bg: "bg-green-50",
  },
  {
    icon: BookOpen,
    title: "Rigorous Academics",
    description: "Waldorf methods meet California standards. Our students develop critical thinking, literacy, and mathematical reasoning through proven, engaging methods.",
    color: "text-oak-gold",
    bg: "bg-amber-50",
  },
  {
    icon: Users,
    title: "Strong Community",
    description: "Families, teachers, and students form a tight-knit community that supports each child's journey through K-8 and beyond.",
    color: "text-oak-teal",
    bg: "bg-teal-50",
  },
  {
    icon: Lightbulb,
    title: "Free Public School",
    description: "As a public charter school, Blue Oak is tuition-free and open to all students — no boundaries, no prerequisites, just a love of learning.",
    color: "text-purple-500",
    bg: "bg-purple-50",
  },
];

export default function ValuePillars() {
  return (
    <section className="py-6 lg:py-8 bg-white">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-6">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
            Education for the Whole Child
          </h2>
          <p className="text-lg text-gray-600 section-subtitle">
            Blue Oak blends the time-tested Waldorf approach with rigorous academics,
            creating lifelong learners, critical thinkers, and creative problem-solvers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pillars.map((pillar) => (
            <div
              key={pillar.title}
              className="group p-8 rounded-2xl border border-gray-100 hover:border-transparent hover:shadow-xl hover:shadow-black/5 transition-all duration-300 hover:-translate-y-1"
            >
              <div className={`w-12 h-12 ${pillar.bg} rounded-xl flex items-center justify-center mb-5`}>
                <pillar.icon className={`w-6 h-6 ${pillar.color}`} />
              </div>
              <h3 className="text-xl font-heading font-semibold text-gray-900 mb-3">
                {pillar.title}
              </h3>
              <p className="text-gray-600 leading-relaxed">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
