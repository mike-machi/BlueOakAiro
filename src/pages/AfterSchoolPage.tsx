import { Link } from "react-router-dom";
import {
  Clock,
  Utensils,
  Star,
  Calendar,
  Users,
  Sun,
  Info,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

export default function AfterSchoolPage() {
  return (
    <>
      <PageHeader
        title="After School Programs"
        subtitle="Extended learning opportunities and enrichment activities"
        breadcrumbs={[
          { label: "Resources", href: "/resources/parents" },
          { label: "After School Programs" },
        ]}
      />

      <section className="py-6 lg:py-8">
        <div className="max-w-5xl mx-auto px-6">
          <div className="grid lg:grid-cols-2 gap-6 mb-5">
            {/* After School Clubs */}
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-oak-blue/10 rounded-xl flex items-center justify-center">
                  <Star className="w-6 h-6 text-oak-blue" />
                </div>
                <div>
                  <h2 className="text-lg font-heading font-bold text-gray-900">After School Clubs</h2>
                  <p className="text-sm text-gray-500">Enrichment activities for all grades</p>
                </div>
              </div>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-5 h-5 text-oak-blue shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">3:15 PM – 4:15 PM</p>
                    <p className="text-xs text-gray-500">Immediately after school dismissal</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Utensils className="w-5 h-5 text-oak-green shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Snacks Provided</p>
                    <p className="text-xs text-gray-500">Healthy snacks included</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Calendar className="w-5 h-5 text-oak-gold shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Three Sessions Per Year</p>
                    <p className="text-xs text-gray-500">Fall, Winter, and Spring</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                Registration is required for each session. Club offerings vary by session and 
                may include art, drama, sports, science, gardening, and more. Contact the school office
                for current offerings and sign-up information.
              </p>
            </div>

            {/* Expanded Learning (ELOP) */}
            <div className="bg-white border border-gray-100 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-oak-teal/10 rounded-xl flex items-center justify-center">
                  <Sun className="w-6 h-6 text-oak-teal" />
                </div>
                <div>
                  <h2 className="text-lg font-heading font-bold text-gray-900">Full Day Programs (ELOP)</h2>
                  <p className="text-sm text-gray-500">Expanded Learning Opportunities Program</p>
                </div>
              </div>
              <div className="space-y-3 mb-4">
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Clock className="w-5 h-5 text-oak-teal shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">8:00 AM – 5:00 PM</p>
                    <p className="text-xs text-gray-500">Full-day supervision and activities</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                  <Utensils className="w-5 h-5 text-oak-green shrink-0" />
                  <div>
                    <p className="font-semibold text-gray-900 text-sm">Meals Provided</p>
                    <p className="text-xs text-gray-500">Breakfast, lunch, and snacks included</p>
                  </div>
                </div>
                <div className="flex items-center gap-3 p-3 bg-emerald-50 rounded-lg">
                  <Users className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div>
                    <p className="font-semibold text-emerald-900 text-sm">No Cost to Families</p>
                    <p className="text-xs text-emerald-700">Funded through the ELOP grant</p>
                  </div>
                </div>
              </div>
              <p className="text-sm text-gray-600">
                ELOP days are offered during summer, school holidays, and breaks when school is 
                not in regular session. Specific dates are published each school year.
              </p>
            </div>
          </div>

          {/* ELOP Schedule */}
          <div className="bg-white border border-gray-100 rounded-xl p-6 mb-5">
            <h2 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-oak-blue" />
              Expanded Learning Days — Typical Schedule
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Specific dates are published annually. Check the{" "}
              <Link to="/resources/calendar" className="text-oak-blue hover:underline">
                school calendar
              </Link>{" "}
              for the current year's schedule.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Period</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Typical Timing</th>
                    <th className="text-left py-3 px-4 font-semibold text-gray-700">Description</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  <tr className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">Summer School</td>
                    <td className="py-3 px-4 text-gray-600">June – July</td>
                    <td className="py-3 px-4 text-gray-600">Extended summer learning program</td>
                  </tr>
                  <tr className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">Fall Break</td>
                    <td className="py-3 px-4 text-gray-600">October / November</td>
                    <td className="py-3 px-4 text-gray-600">Enrichment during fall holiday breaks</td>
                  </tr>
                  <tr className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">Winter Break</td>
                    <td className="py-3 px-4 text-gray-600">December – January</td>
                    <td className="py-3 px-4 text-gray-600">Select days during winter break</td>
                  </tr>
                  <tr className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">Spring Break</td>
                    <td className="py-3 px-4 text-gray-600">March / April</td>
                    <td className="py-3 px-4 text-gray-600">Activities during spring holiday</td>
                  </tr>
                  <tr className="hover:bg-gray-50/50">
                    <td className="py-3 px-4 font-medium text-gray-900">Non-School Days</td>
                    <td className="py-3 px-4 text-gray-600">Various</td>
                    <td className="py-3 px-4 text-gray-600">Select teacher PD days and holidays</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Info box */}
          <div className="bg-oak-cream border border-oak-sand rounded-xl p-6 flex items-start gap-4">
            <Info className="w-6 h-6 text-oak-blue shrink-0 mt-0.5" />
            <div>
              <p className="text-gray-700 font-semibold mb-1">Questions about After School Programs?</p>
              <p className="text-sm text-gray-600">
                Contact the ELOP coordinator, Sarah Eblin, by email at{" "}
                <a href="mailto:saraheblin@blueoakcharterschool.org" className="text-oak-blue hover:underline font-medium">
                  saraheblin@blueoakcharterschool.org
                </a>.
              </p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
