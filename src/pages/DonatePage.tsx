import { Link } from "react-router-dom";
import {
  Heart,
  Gift,
  DollarSign,
  CreditCard,
  Building2,
  Mail,
  ExternalLink,
  Bus,
  ShoppingBag,
  Repeat,
  Scissors,
  Apple,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

const fieldTripCosts = [
  { grade: "Kindergarten", trip: "Misc. Day Trips", cost: "$10 – $40" },
  { grade: "1st Grade", trip: "Misc. Day Trips", cost: "$10 – $40" },
  { grade: "2nd Grade", trip: "Misc. Day Trips", cost: "$25 – $50" },
  { grade: "3rd Grade", trip: "Overnight Farm Trip", cost: "$80 – $150" },
  { grade: "4th Grade", trip: "Sutter's Fort", cost: "$150 – $200" },
  { grade: "5th Grade", trip: "Jug Handle / Pentathlon", cost: "$150 – $200" },
  { grade: "6th Grade", trip: "Shady Creek / Medieval Games", cost: "$350 – $400" },
  { grade: "7th Grade", trip: "Ashland Shakespeare Festival", cost: "$250 – $400" },
  { grade: "8th Grade", trip: "End of Year Class Trip", cost: "$350 – $450" },
];

export default function DonatePage() {
  return (
    <>
      <title>Support Blue Oak — Blue Oak Charter School</title>
      <meta name="description" content="Support Blue Oak Charter School through donations, volunteering, and community programs. Your generosity directly benefits students in our Waldorf-inspired K-8 public charter school in Chico, CA." />
      <PageHeader
        title="Support Blue Oak"
        subtitle="Your generosity makes a difference in every child's education"
        breadcrumbs={[
          { label: "Support" },
          { label: "Donate" },
        ]}
      />

      <section className="py-12 lg:py-10">
        <div className="max-w-6xl mx-auto px-6">
          {/* Hero CTA */}
          <div className="bg-gradient-to-br from-oak-blue to-oak-teal rounded-2xl p-8 lg:p-12 text-white mb-8">
            <div className="max-w-2xl">
              <h2 className="text-2xl lg:text-3xl font-heading font-bold mb-3">
                Every Gift Supports the Whole Child
              </h2>
              <p className="text-white/80 mb-6">
                As a public charter school, Blue Oak relies on the generosity of our community to 
                provide the materials, art supplies, musical instruments, and Waldorf-specific resources 
                that make our education unique. Your donation directly impacts students.
              </p>
              <a
                href="https://www.paypal.com/donate/?hosted_button_id=JWDERGC9Z67MC"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-white text-oak-blue font-bold px-8 py-4 rounded-xl hover:bg-gray-100 transition-colors shadow-lg"
              >
                <Heart className="w-5 h-5" />
                Donate Now via PayPal
              </a>
            </div>
          </div>

          {/* Community Contributions Image */}
          <div className="mb-10">
            <img
              src="/images/contributions.jpg"
              alt="Blue Oak community contributions and donations"
              className="w-full max-w-3xl mx-auto rounded-2xl shadow-md"
            />
          </div>

          <div className="grid lg:grid-cols-3 gap-8 mb-8">
            {/* Ways to Give */}
            <div className="lg:col-span-2 space-y-6">
              <h2 className="text-xl font-heading font-bold text-gray-900">Ways to Give</h2>

              {/* Giving categories */}
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="bg-white border border-gray-100 rounded-xl p-5 text-center">
                  <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Gift className="w-6 h-6 text-oak-blue" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 text-sm">Annual Giving</h3>
                  <p className="text-xs text-gray-500">
                    Materials, art supplies, and Waldorf-specific resources
                  </p>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-5 text-center">
                  <div className="w-12 h-12 bg-oak-teal/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Building2 className="w-6 h-6 text-oak-teal" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 text-sm">Classroom Donations</h3>
                  <p className="text-xs text-gray-500">
                    Donate directly to any classroom or grade level
                  </p>
                </div>
                <div className="bg-white border border-gray-100 rounded-xl p-5 text-center">
                  <div className="w-12 h-12 bg-oak-gold/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                    <Bus className="w-6 h-6 text-oak-gold" />
                  </div>
                  <h3 className="font-bold text-gray-900 mb-1 text-sm">Field Trips</h3>
                  <p className="text-xs text-gray-500">
                    Help fund experiential learning trips
                  </p>
                </div>
              </div>

              {/* How to donate */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h3 className="font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-oak-blue" />
                  How to Donate
                </h3>
                <div className="space-y-4">
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <DollarSign className="w-5 h-5 text-oak-blue shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">PayPal</p>
                      <p className="text-xs text-gray-500">Online donation via PayPal — one-time or monthly</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Mail className="w-5 h-5 text-oak-teal shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Mail or Phone</p>
                      <p className="text-xs text-gray-500">
                        Mail checks to: 2485 Apodaca Place, Chico, CA 95928. Call (530) 879-7483.
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                    <Building2 className="w-5 h-5 text-oak-gold shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-gray-900 text-sm">Front Desk</p>
                      <p className="text-xs text-gray-500">
                        Cash or check accepted at the front office during business hours
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Field Trip Costs */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h3 className="font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Bus className="w-5 h-5 text-oak-teal" />
                  Estimated Field Trip Costs by Grade
                </h3>
                <p className="text-sm text-gray-500 mb-4">
                  Field trips are integral to our Waldorf curriculum. Your donations help ensure 
                  every student can participate regardless of family finances.
                </p>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="bg-gray-50">
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Grade</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-700">Trip</th>
                        <th className="text-right py-3 px-4 font-semibold text-gray-700">Est. Cost</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {fieldTripCosts.map((row) => (
                        <tr key={row.grade} className="hover:bg-gray-50/50">
                          <td className="py-2.5 px-4 font-medium text-gray-900">{row.grade}</td>
                          <td className="py-2.5 px-4 text-gray-600">{row.trip}</td>
                          <td className="py-2.5 px-4 text-gray-900 font-medium text-right">{row.cost}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Year-round fundraisers */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Repeat className="w-4 h-4 text-oak-blue" />
                  Year-Round Fundraisers
                </h3>
                <div className="space-y-3">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                      <DollarSign className="w-4 h-4 text-oak-blue" />
                      Monthly Donations
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Set up recurring support through PayPal to provide steady, reliable funding.
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                      <Scissors className="w-4 h-4 text-oak-gold" />
                      Box Tops for Education
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Download the Box Tops app and scan your receipts — earnings go directly to Blue Oak.
                    </p>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <p className="font-semibold text-gray-900 text-sm flex items-center gap-2">
                      <Apple className="w-4 h-4 text-oak-green" />
                      Farm Fresh to You
                    </p>
                    <p className="text-xs text-gray-500 mt-1">
                      Order organic produce delivery — use code <strong className="text-oak-green">BLUEOAK</strong>
                    </p>
                  </div>
                </div>
              </div>

              {/* Spirit Store */}
              <div className="bg-oak-cream border border-oak-sand rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3 flex items-center gap-2">
                  <ShoppingBag className="w-4 h-4 text-oak-blue" />
                  Spirit Store
                </h3>
                <p className="text-sm text-gray-600 mb-3">
                  Show your Blue Oak pride! T-shirts, hoodies, and more — proceeds support the school.
                </p>
                <a
                  href="https://www.bonfire.com/store/blue-oak/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-oak-blue hover:underline"
                >
                  <ExternalLink className="w-4 h-4" />
                  Visit the Spirit Store
                </a>
              </div>

              {/* Parent Council */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-3">Events & Fundraising</h3>
                <p className="text-sm text-gray-600 mb-3">
                  The Parent Council organizes events like Harvest Festival and May Faire. 
                  Volunteers and donations are always welcome!
                </p>
                <Link
                  to="/community/parent-council"
                  className="text-sm font-semibold text-oak-blue hover:underline"
                >
                  Learn about Parent Council →
                </Link>
              </div>

              {/* Tax info */}
              <div className="bg-white border border-gray-100 rounded-xl p-5">
                <h3 className="font-heading font-bold text-gray-900 mb-2 text-sm">Tax Information</h3>
                <p className="text-xs text-gray-500">
                  Blue Oak Charter School is a public school. Donations may be tax-deductible. 
                  Please consult your tax advisor. Receipts available upon request from the 
                  front office.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
