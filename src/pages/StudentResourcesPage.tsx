import { Link } from "react-router-dom";
import {
  ExternalLink,
  Monitor,
  BookOpen,
  Calculator,
  Keyboard,
  Globe,
  Heart,
  Search,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import SchoolVerse from "../components/shared/SchoolVerse";

const resources = [
  {
    name: "Google Classroom",
    description: "Access your class assignments, materials, and announcements",
    url: "https://classroom.google.com/",
    icon: Monitor,
    color: "bg-blue-500/10 text-blue-600",
  },
  {
    name: "Typing Club",
    description: "Practice and improve your typing skills",
    url: "https://www.typingclub.com/",
    icon: Keyboard,
    color: "bg-orange-500/10 text-orange-600",
  },
  {
    name: "Khan Academy",
    description: "Free learning resources for math, science, and more",
    url: "https://www.khanacademy.org/",
    icon: Calculator,
    color: "bg-teal-500/10 text-teal-600",
  },
  {
    name: "i-Ready",
    description: "Personalized reading and math instruction",
    url: "https://login.i-ready.com/",
    icon: BookOpen,
    color: "bg-indigo-500/10 text-indigo-600",
  },
  {
    name: "Encyclopedia Britannica",
    description: "Research and reference tool for all subjects",
    url: "https://school.eb.com/",
    icon: Search,
    color: "bg-amber-500/10 text-amber-600",
  },
  {
    name: "Encyclopedia",
    description: "General encyclopedia resource",
    url: "https://www.encyclopedia.com/",
    icon: Globe,
    color: "bg-cyan-500/10 text-cyan-600",
  },
];

export default function StudentResourcesPage() {
  return (
    <>
      <PageHeader
        title="Student Resources"
        subtitle="Learning tools, platforms, and helpful links for Blue Oak students"
        breadcrumbs={[
          { label: "Resources", href: "/resources/parents" },
          { label: "Student Resources" },
        ]}
      />

      <section className="py-12 lg:py-10">
        <div className="max-w-5xl mx-auto px-6">
          {/* Quick links grid */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {resources.map((r) => (
              <a
                key={r.name}
                href={r.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-start gap-4 p-5 bg-white border border-gray-100 rounded-xl hover:border-oak-blue/30 hover:shadow-md transition-all group"
              >
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${r.color}`}>
                  <r.icon className="w-5 h-5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-gray-900 group-hover:text-oak-blue transition-colors flex items-center gap-1.5">
                    {r.name}
                    <ExternalLink className="w-3.5 h-3.5 text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h3>
                  <p className="text-sm text-gray-500 mt-1">{r.description}</p>
                </div>
              </a>
            ))}
          </div>

        </div>
      </section>

      <SchoolVerse />

      <section className="py-6 lg:py-8">
        <div className="max-w-5xl mx-auto px-6">
          {/* Need help */}
          <div className="bg-white border border-gray-100 rounded-xl p-6 text-center">
            <h2 className="text-lg font-heading font-bold text-gray-900 mb-2">
              Need Someone to Talk To?
            </h2>
            <p className="text-gray-600 mb-4">
              Our school counselor is here to help with anything you need.
            </p>
            <Link
              to="/resources/counseling"
              className="inline-flex items-center gap-2 bg-oak-teal hover:bg-oak-teal-dark text-white font-semibold px-6 py-3 rounded-xl transition-colors"
            >
              <Heart className="w-4 h-4" />
              Counseling & Support
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
