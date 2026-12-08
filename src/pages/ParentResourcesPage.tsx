import { Link } from "react-router-dom";
import {
  ExternalLink,
  FileText,
  Users,
  Bus,
  AlertCircle,
  Newspaper,
  Calendar,
  ClipboardList,
  Heart,
  ShieldCheck,
  MessageSquare,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const quickLinks = [
  { label: "Parent Council", to: "/community/parent-council", icon: Users },
  { label: "Calendar & Events", to: "/resources/calendar", icon: Calendar },
  { label: "Counseling & Crisis", to: "/resources/counseling", icon: Heart },
  { label: "After School Programs", to: "/resources/after-school", icon: Bus },
  { label: "Attendance & Absences", to: "/resources/attendance", icon: ClipboardList },
];

export default function ParentResourcesPage() {
  return (
    <>
      <PageHeader
        title="Parent Resources"
        subtitle="Communication, support, and community resources for Blue Oak families"
        breadcrumbs={[
          { label: "Resources" },
          { label: "Parent Resources" },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-6xl mx-auto px-6">
          {/* Quick Links */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-5">
            {quickLinks.map((link) => (
              <Link
                key={link.label}
                to={link.to}
                className="flex flex-col items-center gap-2 p-4 bg-white border border-gray-100 rounded-xl hover:border-oak-blue/30 hover:shadow-md transition-all text-center group"
              >
                <div className="w-10 h-10 bg-oak-blue/10 rounded-xl flex items-center justify-center">
                  <link.icon className="w-5 h-5 text-oak-blue" />
                </div>
                <span className="text-sm font-medium text-gray-700 group-hover:text-oak-blue transition-colors">
                  {link.label}
                </span>
              </Link>
            ))}
          </div>

          <div className="grid lg:grid-cols-3 gap-6">
            {/* Main Content */}
            <div className="lg:col-span-2 space-y-5">

              {/* ParentSquare */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-oak-blue/10 rounded-xl flex items-center justify-center">
                    <MessageSquare className="w-5 h-5 text-oak-blue" />
                  </div>
                  <h2 className="text-lg font-heading font-bold text-gray-900">ParentSquare</h2>
                </div>
                <p className="text-gray-600 mb-4">
                  ParentSquare is our primary communication platform for school announcements, teacher
                  messages, event sign-ups, and more. All Blue Oak families have access through an
                  auto-generated account using your preferred email address and phone number on file
                  with the school.
                </p>
                <div className="bg-oak-cream rounded-lg p-4 space-y-3 text-sm text-gray-700">
                  <h3 className="font-semibold text-gray-900">Getting Started:</h3>
                  <ul className="list-disc pl-5 space-y-1.5">
                    <li>
                      <strong>Accounts are created automatically</strong> — look for a welcome email from ParentSquare
                      using the email address on file with the front office
                    </li>
                    <li>
                      <strong>Download the mobile app</strong> — available for{" "}
                      <a href="https://apps.apple.com/app/parentsquare/id981726667" target="_blank" rel="noopener noreferrer" className="text-oak-blue hover:underline">iOS</a> and{" "}
                      <a href="https://play.google.com/store/apps/details?id=com.parentsquare.psapp" target="_blank" rel="noopener noreferrer" className="text-oak-blue hover:underline">Android</a>
                    </li>
                    <li>
                      <strong>Update your notification preferences</strong> — choose how and when you
                      receive messages (email, text, push notifications)
                    </li>
                    <li>
                      <strong>Need help?</strong> Contact the front office or visit{" "}
                      <a href="https://www.parentsquare.com/signin" target="_blank" rel="noopener noreferrer" className="text-oak-blue hover:underline">parentsquare.com</a>
                    </li>
                  </ul>
                </div>
              </div>

              {/* Parent Concerns */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center">
                    <AlertCircle className="w-5 h-5 text-amber-500" />
                  </div>
                  <h2 className="text-lg font-heading font-bold text-gray-900">Parent Concerns</h2>
                </div>
                <p className="text-gray-600 mb-4">
                  If you have a concern about your child's education or experience at Blue Oak,
                  we encourage you to follow this resolution process:
                </p>
                <div className="space-y-3">
                  {[
                    { step: 1, title: "Talk to the Teacher", desc: "Address classroom concerns directly with your child's teacher first." },
                    { step: 2, title: "Contact the Executive Director", desc: "If unresolved, contact Tim Drury to discuss further." },
                    { step: 3, title: "File a Formal Complaint", desc: "If still unresolved, submit a written complaint to the Charter Council." },
                    { step: 4, title: "Appeal to CUSD", desc: "As a last resort, concerns can be escalated to the authorizing district." },
                  ].map((item) => (
                    <div key={item.step} className="flex items-start gap-3">
                      <span className="w-7 h-7 bg-oak-blue text-white rounded-full flex items-center justify-center text-sm font-bold shrink-0">
                        {item.step}
                      </span>
                      <div>
                        <p className="font-semibold text-gray-900 text-sm">{item.title}</p>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-3 border-t border-gray-100">
                  <a
                    href="/docs/policies/BP-1312.3-Uniform-Complaint.pdf"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-oak-blue hover:underline"
                  >
                    <FileText className="w-4 h-4" />
                    Download Uniform Complaint Form (PDF)
                  </a>
                </div>
              </div>
              {/* External Links */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3">Quick Links</h3>
                <div className="space-y-2">
                  {[
                    { label: "ParentSquare", url: "https://www.parentsquare.com/signin" },
                    { label: "EdJoin Employment", url: "https://www.edjoin.org/blueoakcharterschool" },
                    { label: "Spirit Store", url: "https://www.bonfire.com/store/blue-oak/" },
                  ].map((link) => (
                    <a
                      key={link.label}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 p-2 rounded-lg text-sm text-gray-700 hover:bg-gray-50 hover:text-oak-blue transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                      {link.label}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Contact */}
              <div className="bg-oak-cream border border-oak-sand rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-oak-blue" />
                  Need Help?
                </h3>
                <div className="space-y-3 text-sm text-gray-600">
                  <div>
                    <p className="font-semibold text-gray-900">Front Office</p>
                    <p>(530) 879-7483</p>
                    <p>info@blueoakcharterschool.org</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Health Aide</p>
                    <p>Kayla Mahanay</p>
                    <p>kaylamahanay@blueoakcharterschool.org</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">School Counselor</p>
                    <p>Ashley Angel</p>
                    <p>aangel@blueoakcharterschool.org</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Attendance</p>
                    <p>(530) 879-7483 ext. 2005</p>
                    <p>attendance@blueoakcharterschool.org</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Volunteering / Live Scan</p>
                    <p>Maggie Buckley</p>
                    <p>
                      <a href="tel:+15308797483;ext=2006" className="hover:text-oak-blue hover:underline">
                        (530) 879-7483 ext. 2006
                      </a>
                    </p>
                    <p>
                      <a href="mailto:maggie@blueoakcharterschool.org" className="break-words hover:text-oak-blue hover:underline">
                        maggie@blueoakcharterschool.org
                      </a>
                    </p>
                  </div>
                </div>
              </div>

              {/* Year-round fundraisers */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3">
                  Year-Round Fundraisers
                </h3>
                <div className="space-y-3 text-sm">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900">Monthly Donations</p>
                    <p className="text-gray-500">Set up recurring support via PayPal</p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900">Box Tops for Education</p>
                    <p className="text-gray-500">Scan receipts with the Box Tops app</p>
                  </div>
                </div>
              </div>

              {/* North State Parent */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <Newspaper className="w-4 h-4 text-oak-teal" />
                  North State Parent
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  North State Parent is a monthly publication covering parenting issues, family matters,
                  education, health tips, recipes, and more — specifically aimed at the North State region
                  of California.
                </p>
                <p className="text-sm text-gray-500 mb-3">
                  Browse childcare options, special needs resources, and more. A hard copy of the latest
                  issue is also available in the Blue Oak front office.
                </p>
                <a
                  href="https://northstateparent.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-oak-blue hover:underline"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  Visit North State Parent
                </a>
              </div>


            </div>
          </div>
        </div>
      </section>
    </>
  );
}
