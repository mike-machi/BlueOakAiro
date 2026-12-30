import { Link } from "react-router-dom";
import {
  ArrowRight, Calendar, Clock, MapPin, Users, Eye, 
  CheckCircle, MessageSquare, Star, Phone, Mail
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const whatToExpect = [
  {
    icon: Eye,
    title: "Campus Walkthrough",
    description: "Walk through our classrooms and see Waldorf-inspired education in action — from our cozy kindergarten rooms to our creative middle school spaces.",
  },
  {
    icon: Users,
    title: "Meet Our Teachers",
    description: "Meet the dedicated educators who guide your child's journey. Our teachers loop with their students, building deep relationships over multiple years.",
  },
  {
    icon: MessageSquare,
    title: "Ask Questions",
    description: "Get your questions answered by our staff. Learn about our curriculum, enrollment process, extracurriculars, and what makes Blue Oak unique.",
  },
  {
    icon: Star,
    title: "Experience the Community",
    description: "Feel the warmth of the Blue Oak community. Our small school size means every family is known and valued.",
  },
];

const tourTips = [
  "Tours typically last about 45-60 minutes",
  "Children are welcome to join you on the tour",
  "Wear comfortable shoes for walking around campus",
  "Bring any questions you have — we love talking about our school",
  "Free parking is available on campus",
  "Tours are offered during the school year when classes are in session",
];

export default function SchoolToursPage() {
  return (
    <>
      <title>School Tours — Blue Oak Charter School</title>
      <meta name="description" content="Schedule a tour of Blue Oak Charter School in Chico, CA. Visit our classrooms, meet our teachers, and experience our Waldorf-inspired K-8 public charter school community firsthand." />
      <PageHeader
        title="School Tours"
        subtitle="The best way to know Blue Oak is to visit. Come see our classrooms, meet our teachers, and feel the community."
        breadcrumbs={[
          { label: "Enrollment", href: "/enrollment/info" },
          { label: "School Tours" },
        ]}
      />

      {/* Tour CTA Hero */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-6">
                Visit Blue Oak
              </h2>
              <p className="text-lg text-gray-600 mb-4 leading-relaxed">
                We invite prospective families to tour our campus and experience firsthand what makes 
                Blue Oak special. During your visit, you'll walk through our classrooms, see our students 
                engaged in learning, and have the opportunity to ask questions about our program.
              </p>
              <p className="text-lg text-gray-600 mb-5 leading-relaxed">
                Tours are the first step in our enrollment process. We recommend scheduling a tour 
                before submitting a Student Interest Form so you can be confident Blue Oak is the 
                right fit for your family.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <a
                  href="https://docs.google.com/forms/d/e/1FAIpQLSej8MrmCkMfAsUOHKL5_v844SN_Sa81Qo8cCUlXwnuSZ5N6MQ/viewform"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
                >
                  <Calendar className="w-5 h-5" />
                  Schedule a Tour
                </a>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg border border-gray-200"
                >
                  <Phone className="w-5 h-5" />
                  Call Us
                </Link>
              </div>
            </div>

            {/* Tour Info Card */}
            <div className="bg-gradient-to-br from-oak-blue/5 to-oak-teal/5 rounded-2xl p-8 lg:p-10 border border-oak-blue/10">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-6">
                Tour Information
              </h3>
              <div className="space-y-5">
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-oak-blue/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <MapPin className="w-5 h-5 text-oak-blue" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Location</p>
                    <p className="text-gray-600">2485 Apodaca Place, Chico, CA 95928</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-oak-teal/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Clock className="w-5 h-5 text-oak-teal" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Duration</p>
                    <p className="text-gray-600">Approximately 45-60 minutes</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-oak-green/10 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Users className="w-5 h-5 text-oak-green" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Who Can Attend</p>
                    <p className="text-gray-600">Parents, guardians, and children are all welcome</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center flex-shrink-0">
                    <Calendar className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">When</p>
                    <p className="text-gray-600">Tours offered during the school year. Summer tours are scheduled when available.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* What to Expect */}
      <section className="py-6 lg:py-8 bg-oak-cream border-y border-oak-sand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              What to Expect on Your Tour
            </h2>
            <p className="text-lg text-gray-600">
              Our tours give you a complete picture of the Blue Oak experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
            {whatToExpect.map((item, i) => (
              <div key={i} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-300">
                <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center mb-5">
                  <item.icon className="w-6 h-6 text-oak-blue" />
                </div>
                <h3 className="text-xl font-heading font-bold text-gray-900 mb-3">
                  {item.title}
                </h3>
                <p className="text-gray-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Tour Tips */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Before You Visit
            </h2>
            <p className="text-lg text-gray-600">
              A few helpful tips to make the most of your tour.
            </p>
          </div>

          <div className="space-y-4">
            {tourTips.map((tip, i) => (
              <div key={i} className="flex items-start gap-4 p-4 rounded-xl bg-gray-50 border border-gray-100">
                <CheckCircle className="w-5 h-5 text-oak-green flex-shrink-0 mt-0.5" />
                <p className="text-gray-700">{tip}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Can't Make a Tour? */}
      <section className="py-6 lg:py-8 bg-oak-cream border-t border-oak-sand">
        <div className="max-w-4xl mx-auto px-6">
          <div className="bg-white rounded-2xl p-8 lg:p-12 shadow-md border border-gray-100 text-center">
            <h2 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900 mb-4">
              Can't Make a Scheduled Tour?
            </h2>
            <p className="text-gray-600 text-lg mb-5 section-subtitle">
              We understand schedules can be busy. Contact us and we'll do our best to arrange an 
              individual visit at a time that works for your family.
            </p>
            <div className="flex flex-col sm:flex-row justify-center gap-4">
              <a
                href="tel:530-879-7483"
                className="inline-flex items-center justify-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200"
              >
                <Phone className="w-5 h-5" />
                (530) 879-7483
              </a>
              <a
                href="mailto:info@blueoakcharterschool.org"
                className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-gray-900 font-semibold px-6 py-3 rounded-xl transition-all duration-200 border border-gray-200"
              >
                <Mail className="w-5 h-5" />
                info@blueoakcharterschool.org
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Next Steps CTA */}
      <section className="py-6 lg:py-8 bg-gradient-to-br from-oak-teal-dark via-oak-teal to-oak-blue">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-white mb-4">
            After Your Tour
          </h2>
          <p className="text-white/75 text-lg mb-5">
            Loved what you saw? The next step is simple — submit a Student Interest Form to begin enrollment.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <Link
              to="/enrollment/info"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-oak-teal font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Enrollment Info
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/about/why-choose"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20"
            >
              Why Choose Blue Oak?
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
