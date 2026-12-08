import { Link } from "react-router-dom";
import { CalendarDays, BookOpen, ClipboardCheck, ArrowRight } from "lucide-react";

const ways = [
  {
    icon: CalendarDays,
    title: "Visit Our Campus",
    description: "Tour the school, meet our teachers, and see Waldorf-inspired education in action. Tours are recommended for families exploring Blue Oak.",
    link: "/enrollment/tours",
    linkText: "Book a Tour",
    color: "bg-oak-blue",
    tag: "Recommended",
  },
  {
    icon: BookOpen,
    title: "Explore Our Approach",
    description: "Discover how our arts-integrated, experiential curriculum develops the whole child — academically, socially, and creatively.",
    link: "/academics/waldorf-education",
    linkText: "Learn About Waldorf",
    color: "bg-oak-teal",
    tag: null,
  },
  {
    icon: ClipboardCheck,
    title: "Submit an Interest Form",
    description: "Ready to join? Submit a Student Interest Form to request enrollment for your child in grades TK–8. Blue Oak is tuition-free and open to all.",
    link: "/enrollment/info",
    linkText: "Start Enrollment",
    color: "bg-oak-green",
    tag: null,
  },
];

export default function EnrollmentSteps() {
  return (
    <section className="py-6 lg:py-8 bg-oak-cream">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center mb-6">
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
            Getting Started Is Easy
          </h2>
          <p className="text-lg text-gray-600 section-subtitle">
            There are several ways to learn about Blue Oak and begin your family's journey.
            Explore any of these at your own pace.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-6">
          {ways.map((item) => (
            <div key={item.title} className="relative">
              <div className="relative bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-lg transition-all duration-300 h-full flex flex-col">
                <div className="flex items-center gap-4 mb-6">
                  <div className={`w-14 h-14 ${item.color} rounded-xl flex items-center justify-center flex-shrink-0`}>
                    <item.icon className="w-7 h-7 text-white" />
                  </div>
                  {item.tag && (
                    <span className="text-xs font-semibold text-oak-blue bg-oak-blue/10 px-2.5 py-1 rounded-full">
                      {item.tag}
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-heading font-semibold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed mb-6 flex-1">
                  {item.description}
                </p>

                <Link
                  to={item.link}
                  className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors group"
                >
                  {item.linkText}
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
