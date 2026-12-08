import { Link } from "react-router-dom";
import {
  ArrowRight, ClipboardList, Search, UserPlus,
  FileText, CheckCircle, Calendar, HelpCircle, Shuffle, ExternalLink
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";
import Accordion from "../components/shared/Accordion";

const requiredDocuments = [
  { name: "Birth Certificate", description: "Original or certified copy verifying date of birth" },
  { name: "Proof of Residency", description: "Utility bill, lease agreement, or similar document" },
  { name: "Immunization Records", description: "Up-to-date California immunization records" },
  { name: "Oral Health Assessment", description: "Required for kindergarten and first-time enrollees" },
  { name: "Health Examination", description: "Physical examination within 18 months of enrollment" },
];

const faqItems = [
  {
    question: "How do I enroll my child at Blue Oak?",
    answer: (
      <div className="space-y-3">
        <p>Start by submitting a <strong>Student Interest Form</strong> — that's the most important step. You can also schedule a campus tour to see the school in person, though tours are optional.</p>
        <p>Once your interest form is reviewed and a spot is available, our Registrar will reach out to guide you through the enrollment paperwork.</p>
        <p>Contact our Student Services Coordinator / Registrar, Kellie Machi, at <a href="mailto:Kellie@blueoakcharterschool.org" className="text-oak-blue hover:underline">Kellie@blueoakcharterschool.org</a> or (530) 879-7483 ext. 2037 with any questions.</p>
      </div>
    ),
  },
  {
    question: "Is there a lottery or waitlist?",
    answer: (
      <div className="space-y-3">
        <p>If more students apply than we have spots available, we hold a public lottery. The lottery is random and does not consider academic performance, interviews, or other criteria.</p>
        <p>Preference in the lottery is given to:</p>
        <ul className="list-disc list-inside space-y-1">
          <li>Siblings of currently enrolled students</li>
          <li>Children of Blue Oak employees</li>
        </ul>
        <p>Students not placed through the lottery are added to a waitlist. As spots open during the year, families are contacted in waitlist order.</p>
      </div>
    ),
  },
  {
    question: "Can my child enroll mid-year?",
    answer: "Yes! We accept enrollment applications throughout the school year, subject to availability. If a spot is open in your child's grade, we can begin the enrollment process right away. If not, your child will be placed on our waitlist. Contact our Registrar to check current availability.",
  },
  {
    question: "Is Blue Oak really free?",
    answer: "Yes! Blue Oak Charter School is a free public charter school. There is no tuition, no entrance exam, and no attendance boundary — any California student may apply. We are funded through the same public education funding as other California public schools, authorized by Chico Unified School District.",
  },
  {
    question: "What grades does Blue Oak serve?",
    answer: "Blue Oak serves students in Transitional Kindergarten (TK) through 8th grade. We offer two kindergarten classrooms (Maple Rose and Huckleberry) and one class per grade for grades 1-8.",
  },
  {
    question: "What are the age requirements for kindergarten?",
    answer: (
      <div className="space-y-3">
        <p>California age requirements apply:</p>
        <ul className="list-disc list-inside space-y-1">
          <li><strong>Transitional Kindergarten (TK):</strong> Children who turn 4 on or before September 1st of the current school year are eligible for TK.</li>
          <li><strong>Kindergarten:</strong> Children who turn 5 on or before September 1st of the current school year are eligible for Kindergarten.</li>
        </ul>
        <p>Blue Oak offers a two-year kindergarten program. Many families choose to have their child attend kindergarten for two years, which is common in Waldorf-inspired schools and provides a strong developmental foundation.</p>
      </div>
    ),
  },
  {
    question: "Does Blue Oak support students with IEP or 504 plans?",
    answer: "Absolutely. Blue Oak Charter School provides full special education services as required by law. We have a dedicated special education team including resource teachers, a school psychologist, and a speech pathologist. We work closely with families and El Dorado CharterSELPA to ensure all students receive the support they need.",
  },
  {
    question: "What is Blue Oak's relationship with Chico Unified School District?",
    answer: "Blue Oak is a public charter school authorized by Chico Unified School District (CUSD). While we operate independently and have our own governing board (Charter Council), we are part of the public school system and are held to the same accountability standards as other California public schools.",
  },
];

export default function EnrollmentPage() {
  return (
    <>
      <PageHeader
        title="Enrollment"
        subtitle="Join the Blue Oak community — a free, public, Waldorf-inspired K-8 charter school open to all families"
        breadcrumbs={[{ label: "Enrollment" }]}
      />

      {/* Free Public School Banner */}
      <section className="bg-oak-green/5 border-b border-oak-green/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex items-center gap-4 justify-center">
            <CheckCircle className="w-6 h-6 text-oak-green flex-shrink-0" />
            <p className="text-oak-green font-semibold text-lg text-center">
              Blue Oak is a <strong>free public charter school</strong> — no tuition, no entrance exams, no attendance boundaries
            </p>
          </div>
        </div>
      </section>

      {/* How to Enroll — image + action cards side-by-side */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-3">
              How to Enroll
            </h2>
            <p className="text-lg text-gray-600">
              Enrolling at Blue Oak starts with a Student Interest Form. Tours are recommended
              but optional — explore at your own pace.
            </p>
          </div>

          <div className="grid lg:grid-cols-5 gap-6 items-start max-w-6xl mx-auto">
            {/* Chalkboard image — 2 cols */}
            <div className="lg:col-span-2 flex items-start justify-center">
              <img
                src="/images/chalkboard-drawing-cropped.jpg"
                alt="Chalkboard drawing of children holding hands by Blue Oak students"
                className="w-full max-w-sm rounded-2xl shadow-lg"
              />
            </div>

            {/* Action cards — 3 cols */}
            <div className="lg:col-span-3 space-y-4">
              {/* Primary: Interest Form */}
              <div className="bg-oak-green/5 border-2 border-oak-green/20 rounded-xl p-6 hover:border-oak-green/40 transition-colors">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-oak-green rounded-xl flex items-center justify-center flex-shrink-0">
                    <ClipboardList className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-heading font-bold text-gray-900">Submit a Student Interest Form</h3>
                      <span className="text-xs font-semibold text-oak-green bg-oak-green/10 px-2 py-0.5 rounded-full whitespace-nowrap">Start here</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">
                      This is the most important step. Submitting an interest form puts your child on our list for enrollment.
                      Our registrar will follow up once a spot is available.
                    </p>
                    <a
                      href="https://docs.google.com/forms/d/e/1FAIpQLSeKEAIfZdvR4TnWW5ALyjUB0b_gHxfreVuFrtN3w1J4XdDVSQ/viewform"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 bg-oak-green hover:bg-oak-green/90 text-white font-semibold px-5 py-2.5 rounded-lg transition-colors text-sm"
                    >
                      Open Interest Form
                      <ExternalLink className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Secondary: Tour */}
              <div className="bg-white border border-gray-100 rounded-xl p-6 hover:shadow-md transition-all">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-oak-blue rounded-xl flex items-center justify-center flex-shrink-0">
                    <Search className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-heading font-bold text-gray-900">Visit Our Campus</h3>
                      <span className="text-xs font-semibold text-oak-blue bg-oak-blue/10 px-2 py-0.5 rounded-full whitespace-nowrap">Recommended</span>
                    </div>
                    <p className="text-gray-600 text-sm mb-4">
                      Tours are a great way to experience Blue Oak firsthand — meet teachers, see classrooms,
                      and learn about our Waldorf-inspired approach. Tours are optional and can happen before or after you submit an interest form.
                    </p>
                    <Link
                      to="/enrollment/tours"
                      className="inline-flex items-center gap-2 text-oak-blue font-semibold hover:text-oak-blue-dark transition-colors text-sm"
                    >
                      Schedule a Tour
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              </div>

              {/* Tertiary: Complete Enrollment */}
              <div className="bg-gray-50 border border-gray-100 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 bg-gray-400 rounded-xl flex items-center justify-center flex-shrink-0">
                    <UserPlus className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <h3 className="text-lg font-heading font-bold text-gray-900">Complete Enrollment</h3>
                      <span className="text-xs font-semibold text-gray-500 bg-gray-200 px-2 py-0.5 rounded-full whitespace-nowrap">After acceptance</span>
                    </div>
                    <p className="text-gray-600 text-sm">
                      Once your interest form has been reviewed and a spot is available, our Registrar will contact you
                      with next steps to complete the enrollment paperwork. You don't need to do anything for this step
                      until you hear from us.
                    </p>
                    <p className="text-gray-500 text-xs mt-3">
                      Questions? Contact Registrar Kellie Machi at{" "}
                      <a href="mailto:Kellie@blueoakcharterschool.org" className="text-oak-blue hover:underline">
                        Kellie@blueoakcharterschool.org
                      </a>{" "}
                      or <a href="tel:530-879-7483" className="text-oak-blue hover:underline">(530) 879-7483 ext. 2037</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Lottery & Waitlist */}
      <section className="py-6 lg:py-8 bg-oak-cream border-y border-oak-sand">
        <div className="max-w-7xl mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
            <div>
              <div className="flex items-center gap-3 mb-6">
                <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center">
                  <Shuffle className="w-6 h-6 text-oak-blue" />
                </div>
                <h2 className="text-2xl sm:text-3xl font-heading font-bold text-gray-900">
                  Lottery & Waitlist
                </h2>
              </div>
              <div className="space-y-4 text-gray-600 leading-relaxed">
                <p>
                  As a public charter school, Blue Oak is open to all students regardless of where they live in California. 
                  When we receive more applications than available spots, we hold a fair, public lottery.
                </p>
                <p>
                  <strong>Lottery preference is given to:</strong>
                </p>
                <ul className="space-y-2">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-oak-green flex-shrink-0 mt-0.5" />
                    <span>Siblings of currently enrolled students</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-5 h-5 text-oak-green flex-shrink-0 mt-0.5" />
                    <span>Children of Blue Oak employees</span>
                  </li>
                </ul>
                <p>
                  Students not selected in the lottery are placed on a waitlist. When spots become available during 
                  the school year, families are contacted in waitlist order.
                </p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-8 shadow-md border border-gray-100">
              <h3 className="text-xl font-heading font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-oak-blue" />
                Key Dates
              </h3>
              <div className="space-y-4">
                <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
                  <div className="w-10 h-10 bg-oak-blue/10 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold text-oak-blue">
                    1
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Open Enrollment Period</p>
                    <p className="text-sm text-gray-500">Interest forms accepted throughout the year</p>
                  </div>
                </div>
                <div className="flex items-start gap-4 pb-4 border-b border-gray-100">
                  <div className="w-10 h-10 bg-oak-teal/10 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold text-oak-teal">
                    2
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Public Lottery</p>
                    <p className="text-sm text-gray-500">Held when applications exceed available spots</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 bg-oak-green/10 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold text-oak-green">
                    3
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900">Enrollment Confirmation</p>
                    <p className="text-sm text-gray-500">Complete paperwork once a spot is offered</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Required Documents */}
      <section className="py-6 lg:py-8 bg-white">
        <div className="max-w-7xl mx-auto px-6">
          <div className="section-intro text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-3">
              Required Documents
            </h2>
            <p className="text-lg text-gray-600">
              Please have the following documents ready when completing enrollment.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {requiredDocuments.map((doc, i) => (
              <div
                key={i}
                className="flex items-start gap-4 p-6 rounded-xl border border-gray-100 bg-gray-50/50 hover:bg-white hover:shadow-md hover:border-transparent transition-all duration-300"
              >
                <div className="w-10 h-10 bg-oak-blue/10 rounded-lg flex items-center justify-center flex-shrink-0">
                  <FileText className="w-5 h-5 text-oak-blue" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 mb-1">{doc.name}</h3>
                  <p className="text-sm text-gray-500">{doc.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="max-w-3xl mx-auto mt-8 p-5 bg-oak-blue/5 rounded-xl border border-oak-blue/10">
            <div className="flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-oak-blue flex-shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-gray-900 mb-1">Questions about enrollment?</p>
                <p className="text-gray-600 text-sm">
                  Contact our Registrar, Kellie Machi, at{" "}
                  <a href="mailto:Kellie@blueoakcharterschool.org" className="text-oak-blue hover:underline">
                    Kellie@blueoakcharterschool.org
                  </a>{" "}
                  or call <a href="tel:530-879-7483" className="text-oak-blue hover:underline">(530) 879-7483 ext. 2037</a>.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-6 lg:py-8 bg-oak-cream">
        <div className="max-w-3xl mx-auto px-6">
          <div className="text-center mb-5">
            <h2 className="text-3xl sm:text-4xl font-heading font-bold text-gray-900 mb-4">
              Enrollment FAQs
            </h2>
            <p className="text-lg text-gray-600">
              Common questions from families considering Blue Oak.
            </p>
          </div>
          <Accordion items={faqItems} />
        </div>
      </section>

      {/* CTA */}
      <section className="py-6 lg:py-8 bg-gradient-to-br from-oak-blue-dark via-oak-blue to-oak-teal">
        <div className="max-w-3xl mx-auto px-6 text-center">
          <h2 className="text-3xl font-heading font-bold text-white mb-4">
            Ready to Get Started?
          </h2>
          <p className="text-white/75 text-lg mb-5">
            Submit a Student Interest Form to begin — it's the fastest way to get your child enrolled.
          </p>
          <div className="flex flex-col sm:flex-row justify-center gap-4">
            <a
              href="https://docs.google.com/forms/d/e/1FAIpQLSeKEAIfZdvR4TnWW5ALyjUB0b_gHxfreVuFrtN3w1J4XdDVSQ/viewform"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 bg-white hover:bg-gray-50 text-oak-blue font-semibold px-8 py-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
            >
              Open Interest Form
              <ExternalLink className="w-5 h-5" />
            </a>
            <Link
              to="/enrollment/tours"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/20 text-white font-semibold px-8 py-4 rounded-xl transition-all duration-200 border border-white/20"
            >
              Schedule a Tour
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
