import {
  Heart,
  Phone,
  MessageCircle,
  Shield,
  AlertTriangle,
  Users,
  BookOpen,
  Star,
  ExternalLink,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const crisisResources = [
  {
    name: "988 Suicide & Crisis Lifeline",
    description: "Free, confidential support 24/7",
    phone: "988",
    secondary: "or 1-800-273-8255",
    url: "https://988lifeline.org/",
    color: "bg-red-500",
  },
  {
    name: "Crisis Text Line",
    description: "Text-based crisis support",
    phone: "Text LISTEN to 741741",
    url: "https://www.crisistextline.org/",
    color: "bg-purple-500",
  },
  {
    name: "Butte County Behavioral Health Crisis Line",
    description: "Local crisis support",
    phone: "1-800-334-6622",
    secondary: "or (530) 891-2810",
    color: "bg-orange-500",
  },
  {
    name: "Trevor Lifeline (LGBTQ+ Youth)",
    description: "Crisis support for LGBTQ+ young people",
    phone: "1-866-488-7386",
    url: "https://www.thetrevorproject.org/",
    color: "bg-blue-500",
  },
  {
    name: "North Valley Talk Line",
    description: "Non-emergency mental health support",
    phone: "1-855-582-5554",
    color: "bg-teal-500",
  },
  {
    name: "HEART (Homeless Education)",
    description: "Support for families experiencing homelessness",
    phone: "1-877-478-6929",
    color: "bg-amber-500",
  },
];

const counselingTopics = [
  "Friendship & Social Skills",
  "Anxiety & Stress Management",
  "Grief & Loss",
  "Self-Esteem & Confidence",
  "Anger Management",
  "Conflict Resolution",
  "Bullying Prevention",
  "Family Changes & Transitions",
];

const services = [
  "Small group counseling sessions",
  "Lunch bunch social groups",
  "Classroom lessons on social-emotional learning",
  "Individual counseling support",
  "Crisis intervention",
  "Parent consultation",
  "Community resource referrals",
];

export default function CounselingCrisisPage() {
  return (
    <>
      <PageHeader
        title="Counseling & Crisis Resources"
        subtitle="Support for students and families — you are never alone"
        breadcrumbs={[
          { label: "Resources", href: "/resources/parents" },
          { label: "Counseling & Crisis" },
        ]}
      />

      <section className="py-12 lg:py-10">
        <div className="max-w-6xl mx-auto px-6">
          {/* Crisis banner */}
          <div className="bg-red-50 border border-red-200 rounded-xl p-6 mb-8">
            <div className="flex items-start gap-4">
              <AlertTriangle className="w-8 h-8 text-red-500 shrink-0 mt-1" />
              <div>
                <h2 className="text-lg font-bold text-red-900 mb-2">
                  If You or Someone You Know Is in Immediate Danger
                </h2>
                <p className="text-red-800 mb-3">Call <strong>911</strong> immediately.</p>
                <p className="text-red-700 text-sm">
                  For a mental health crisis, call or text <strong>988</strong> (Suicide & Crisis Lifeline) 
                  for free, confidential support available 24/7.
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* School Counselor */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 bg-oak-teal/10 rounded-xl flex items-center justify-center shrink-0">
                    <Heart className="w-8 h-8 text-oak-teal" />
                  </div>
                  <div>
                    <h2 className="text-xl font-heading font-bold text-gray-900 mb-1">
                      Ashley Angel
                    </h2>
                    <p className="text-oak-teal font-medium mb-3">School Counselor</p>
                    <p className="text-gray-600 text-sm leading-relaxed">
                      Ashley is dedicated to supporting the social-emotional well-being of all Blue Oak 
                      students. She provides individual and group counseling, classroom lessons, and 
                      connects families with community resources. Ashley is available to meet with 
                      students and parents — don't hesitate to reach out.
                    </p>
                    <p className="mt-3 text-sm">
                      <a href="mailto:aangel@blueoakcharterschool.org" className="text-oak-blue hover:underline font-medium">
                        aangel@blueoakcharterschool.org
                      </a>
                    </p>
                  </div>
                </div>
              </div>

              {/* Mission & Services */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-oak-blue" />
                  School Counseling Program
                </h2>
                <p className="text-gray-600 mb-4 text-sm">
                  Our school counseling program supports the academic, career, and social-emotional 
                  development of all students. We create a safe, nurturing environment where every 
                  child can thrive.
                </p>
                <h3 className="font-semibold text-gray-900 mb-2 text-sm">Services Offered:</h3>
                <ul className="grid sm:grid-cols-2 gap-2">
                  {services.map((s) => (
                    <li key={s} className="flex items-center gap-2 text-sm text-gray-600">
                      <Star className="w-3.5 h-3.5 text-oak-gold shrink-0" />
                      {s}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Topics */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Users className="w-5 h-5 text-oak-teal" />
                  Counseling Topics
                </h2>
                <div className="flex flex-wrap gap-2">
                  {counselingTopics.map((topic) => (
                    <span
                      key={topic}
                      className="text-sm bg-oak-teal/10 text-oak-teal px-4 py-2 rounded-full"
                    >
                      {topic}
                    </span>
                  ))}
                </div>
              </div>

              {/* CARE Team */}
              <div className="bg-oak-cream border border-oak-sand rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-3">
                  CARE Team — Non-Emergency Support
                </h2>
                <p className="text-gray-600 mb-3 text-sm">
                  For non-immediate assistance and mental health support, Butte County's CARE Team 
                  can help connect you with ongoing resources and services.
                </p>
                <div className="flex items-center gap-3">
                  <Phone className="w-5 h-5 text-oak-blue" />
                  <span className="font-bold text-gray-900">(530) 783-CARE (2273)</span>
                </div>
              </div>

              {/* Mental health tips */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4">
                  Mental Health Tips
                </h2>
                <div className="grid sm:grid-cols-2 gap-6">
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-2">
                      <Heart className="w-4 h-4 text-pink-500" />
                      For Kids & Teens
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Talk to a trusted adult about how you're feeling</li>
                      <li>• Practice deep breathing when you feel stressed</li>
                      <li>• Stay connected with friends and family</li>
                      <li>• Get outside and move your body every day</li>
                      <li>• It's okay to ask for help — everyone needs it sometimes</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900 text-sm mb-3 flex items-center gap-2">
                      <Shield className="w-4 h-4 text-oak-blue" />
                      For Parents & Caregivers
                    </h3>
                    <ul className="space-y-2 text-sm text-gray-600">
                      <li>• Create open, non-judgmental communication</li>
                      <li>• Watch for changes in behavior, sleep, or appetite</li>
                      <li>• Limit screen time and model healthy media habits</li>
                      <li>• Maintain consistent routines and boundaries</li>
                      <li>• Don't hesitate to reach out to our counselor</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            {/* Sidebar — Crisis Resources */}
            <div>
              <div className="bg-white border border-gray-100 rounded-xl p-5 sticky top-24">
                <h3 className="font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Phone className="w-4 h-4 text-red-500" />
                  Crisis Resources
                </h3>
                <div className="space-y-3">
                  {crisisResources.map((r) => (
                    <div key={r.name} className="p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-1">
                        <div className={`w-2 h-2 rounded-full ${r.color}`} />
                        <p className="font-semibold text-gray-900 text-sm">{r.name}</p>
                      </div>
                      <p className="text-xs text-gray-500 mb-1.5">{r.description}</p>
                      <p className="font-bold text-gray-900 text-sm flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5" />
                        {r.phone}
                      </p>
                      {r.secondary && (
                        <p className="text-xs text-gray-500 ml-5">{r.secondary}</p>
                      )}
                      {r.url && (
                        <a
                          href={r.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs text-oak-blue hover:underline mt-1 ml-5"
                        >
                          <ExternalLink className="w-3 h-3" />
                          Website
                        </a>
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                  <p className="text-xs text-blue-800 flex items-start gap-2">
                    <MessageCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>
                      <strong>988 Suicide & Crisis Lifeline:</strong> Call or text 988. 
                      Available 24/7. Free and confidential.
                    </span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
