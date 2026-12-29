import { Link } from "react-router-dom";
import {
  Phone, Mail, MapPin, Clock, Users, Briefcase,
  ExternalLink, ArrowRight
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const contactInfo = [
  {
    icon: Phone,
    label: "Phone",
    value: "(530) 879-7483",
    href: "tel:530-879-7483",
    color: "bg-oak-blue/10 text-oak-blue",
  },
  {
    icon: Phone,
    label: "Fax",
    value: "(530) 879-7490",
    href: null,
    color: "bg-gray-100 text-gray-500",
  },
  {
    icon: Mail,
    label: "Email",
    value: "info@blueoakcharterschool.org",
    href: "mailto:info@blueoakcharterschool.org",
    color: "bg-oak-teal/10 text-oak-teal",
  },
  {
    icon: MapPin,
    label: "Address",
    value: "450 W. East Ave, Chico, CA 95926",
    href: "https://maps.google.com/?q=450+W+East+Ave+Chico+CA+95926",
    color: "bg-oak-green/10 text-oak-green",
  },
];

const departments = [
  {
    title: "Front Office",
    description: "General inquiries, visitor check-in, enrollment packets",
    contact: "info@blueoakcharterschool.org",
    phone: "(530) 879-7483",
  },
  {
    title: "Enrollment & Registration",
    description: "New student enrollment, transfers, enrollment paperwork",
    contact: "Kellie@blueoakcharterschool.org",
    phone: "(530) 879-7483 ext. 2037",
    person: "Kellie Machi, Student Services Coordinator / Registrar",
  },
  {
    title: "Attendance",
    description: "Report absences, planned absences, independent study",
    contact: "attendance@blueoakcharterschool.org",
    phone: "(530) 879-7483 ext. 2005",
  },
  {
    title: "Executive Director",
    description: "School leadership, policy, partnerships",
    contact: null,
    phone: "(530) 879-7483",
    person: "Tim Drury",
  },
  {
    title: "School Counselor",
    description: "Student wellbeing, social-emotional support, crisis resources",
    contact: null,
    phone: "(530) 879-7483",
    person: "Ashley Angel",
  },
];

export default function ContactPage() {
  return (
    <>
      <title>Contact Us — Blue Oak Charter School</title>
      <meta name="description" content="Get in touch with Blue Oak Charter School. Find phone, email, office hours, and department contacts, or send us a message using our online form." />
      <PageHeader
        title="Contact Us"
        subtitle="We'd love to hear from you. Reach out by phone, email, or visit us on campus."
        breadcrumbs={[{ label: "Contact Us" }]}
      />

      {/* Contact Info Cards */}
      <section className="py-10 lg:py-14 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {contactInfo.map((item, i) => (
              <div key={i} className="bg-gray-50 rounded-2xl p-6 border border-gray-100 hover:shadow-md hover:border-transparent transition-all duration-300">
                <div className={`w-12 h-12 ${item.color} rounded-xl flex items-center justify-center mb-4`}>
                  <item.icon className="w-6 h-6" />
                </div>
                <p className="text-sm font-medium text-gray-400 uppercase tracking-wider mb-1">{item.label}</p>
                {item.href ? (
                  <a
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="text-gray-900 font-semibold hover:text-oak-blue transition-colors break-all"
                  >
                    {item.value}
                  </a>
                ) : (
                  <p className="text-gray-900 font-semibold">{item.value}</p>
                )}
              </div>
            ))}
          </div>

          {/* Office Hours */}
          <div className="max-w-3xl mx-auto bg-oak-blue/5 rounded-2xl p-6 lg:p-8 border border-oak-blue/10 mb-10">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-6 h-6 text-oak-blue" />
              <h2 className="text-xl font-heading font-bold text-gray-900">Office Hours</h2>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <p className="font-semibold text-gray-900 mb-1">During School Year</p>
                <p className="text-gray-600">Monday – Friday: 8:00 AM – 4:00 PM</p>
              </div>
              <div>
                <p className="font-semibold text-gray-900 mb-1">Summer Hours</p>
                <p className="text-gray-600">Open by appointment only</p>
              </div>
            </div>
          </div>

          {/* Main Grid: Form + Departments */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-10">
            {/* Contact Form — Google Form embed */}
            <div className="lg:col-span-3">
              <h2 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900 mb-2">
                Send Us a Message
              </h2>
              <p className="text-gray-600 mb-6">
                Fill out the form below and we'll get back to you as soon as possible.
              </p>
              <div className="rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <iframe
                  src="https://docs.google.com/forms/d/e/1FAIpQLSdYL0GIsNosw0kFrPXYVQfRX_Qyn12MtJ-trbMPL5f8aNPT7A/viewform?embedded=true"
                  title="Contact Us"
                  width="100%"
                  height="900"
                  frameBorder="0"
                  marginHeight={0}
                  marginWidth={0}
                  className="block w-full"
                >
                  Loading form…
                </iframe>
              </div>
            </div>

            {/* Department Directory */}
            <div className="lg:col-span-2">
              <h2 className="text-2xl font-heading font-bold text-gray-900 mb-2">
                Department Directory
              </h2>
              <p className="text-gray-600 mb-6">
                Need to reach a specific department? Here's who can help.
              </p>

              <div className="space-y-4">
                {departments.map((dept, i) => (
                  <div key={i} className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                    <h3 className="font-semibold text-gray-900 mb-1">{dept.title}</h3>
                    {dept.person && (
                      <p className="text-sm text-oak-blue font-medium mb-1">{dept.person}</p>
                    )}
                    <p className="text-sm text-gray-500 mb-3">{dept.description}</p>
                    <div className="space-y-1.5">
                      {dept.contact && (
                        <a
                          href={`mailto:${dept.contact}`}
                          className="flex items-center gap-2 text-sm text-gray-700 hover:text-oak-blue transition-colors"
                        >
                          <Mail className="w-3.5 h-3.5" />
                          {dept.contact}
                        </a>
                      )}
                      <a
                        href="tel:530-879-7483"
                        className="flex items-center gap-2 text-sm text-gray-700 hover:text-oak-blue transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5" />
                        {dept.phone}
                      </a>
                    </div>
                  </div>
                ))}
              </div>

              {/* Quick Links */}
              <div className="mt-8 space-y-3">
                <h3 className="font-semibold text-gray-900">Quick Links</h3>
                <Link
                  to="/about/faculty-staff"
                  className="flex items-center gap-2 text-oak-blue font-medium hover:text-oak-blue-dark transition-colors"
                >
                  <Users className="w-4 h-4" />
                  Faculty & Staff Directory
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <a
                  href="https://www.edjoin.org/blueoakcharterschool"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 text-oak-blue font-medium hover:text-oak-blue-dark transition-colors"
                >
                  <Briefcase className="w-4 h-4" />
                  Employment Opportunities
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-10 lg:py-14 bg-oak-cream border-t border-oak-sand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-8">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Find Us
            </h2>
            <p className="text-lg text-gray-600">
              Located in the heart of Chico, California
            </p>
          </div>

          <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100">
            <div className="aspect-video bg-gray-100 relative">
              <iframe
                title="Blue Oak Charter School Location"
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3071.5!2d-121.8477!3d39.7289!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x808327ed47e5c3c7%3A0x7cc2f93b8c0e7c0a!2s450%20W%20East%20Ave%2C%20Chico%2C%20CA%2095926!5e0!3m2!1sen!2sus!4v1700000000000!5m2!1sen!2sus"
                className="absolute inset-0 w-full h-full"
                style={{ border: 0 }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <p className="font-semibold text-gray-900">Blue Oak Charter School</p>
                <p className="text-gray-600">450 W. East Ave, Chico, CA 95926</p>
              </div>
              <a
                href="https://maps.google.com/?q=450+W+East+Ave+Chico+CA+95926"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-oak-blue hover:bg-oak-blue-dark text-white font-semibold px-6 py-3 rounded-xl transition-all duration-200"
              >
                <MapPin className="w-4 h-4" />
                Get Directions
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
