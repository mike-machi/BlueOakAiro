import {
  Clock,
  Phone,
  Mail,
  FileText,
  AlertCircle,
  CheckCircle,
  CalendarDays,
  ClipboardList,
} from "lucide-react";
import PageHeader from "../components/shared/PageHeader";

export default function AttendancePage() {
  return (
    <>
      <PageHeader
        title="Attendance & Absences"
        subtitle="Reporting absences, early sign-outs, and independent study"
        breadcrumbs={[
          { label: "Resources", href: "/resources/parents" },
          { label: "Attendance & Absences" },
        ]}
      />

      <section className="py-12 lg:py-10">
        <div className="max-w-5xl mx-auto px-6">
          {/* Importance */}
          <div className="bg-oak-cream border border-oak-sand rounded-xl p-6 mb-10">
            <div className="flex items-start gap-4">
              <CheckCircle className="w-8 h-8 text-oak-green shrink-0 mt-1" />
              <div>
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-2">
                  Every Day Counts
                </h2>
                <p className="text-gray-600">
                  Regular attendance is critical to your child's success. Students who attend school 
                  daily are more engaged, perform better academically, and develop stronger social 
                  connections. California law requires children ages 6-18 to attend school regularly.
                </p>
              </div>
            </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-8">
              {/* Report an Absence */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Phone className="w-5 h-5 text-oak-blue" />
                  Reporting an Absence
                </h2>
                <p className="text-gray-600 mb-4 text-sm">
                  Please report all absences as early as possible on the day of the absence. 
                  You can call or email:
                </p>
                <div className="grid sm:grid-cols-2 gap-4 mb-4">
                  <div className="flex items-center gap-3 p-4 bg-oak-blue/5 rounded-xl">
                    <Phone className="w-5 h-5 text-oak-blue shrink-0" />
                    <div>
                      <p className="font-bold text-gray-900">(530) 879-7483</p>
                      <p className="text-xs text-gray-500">ext. 2005</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-oak-blue/5 rounded-xl">
                    <Mail className="w-5 h-5 text-oak-blue shrink-0" />
                    <div>
                      <a
                        href="mailto:attendance@blueoakcharterschool.org"
                        className="font-bold text-oak-blue hover:underline text-sm"
                      >
                        attendance@blueoak<wbr />charterschool.org
                      </a>
                    </div>
                  </div>
                </div>
                <p className="text-sm text-gray-500">
                  When reporting, please include your child's name, grade, teacher, and reason for absence.
                </p>
              </div>

              {/* Appointments & Early Sign-Out */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <Clock className="w-5 h-5 text-oak-teal" />
                  Appointments & Early Sign-Out
                </h2>
                <div className="space-y-3 text-sm text-gray-600">
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-oak-green shrink-0 mt-1" />
                    <p>
                      Please schedule appointments outside of school hours whenever possible.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-oak-green shrink-0 mt-1" />
                    <p>
                      If your child has an appointment during the school day, come to the front 
                      office to sign them out. Students will not be released directly from the classroom.
                    </p>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle className="w-4 h-4 text-oak-green shrink-0 mt-1" />
                    <p>
                      A parent or authorized adult must sign the child out in person. 
                      Photo ID may be required.
                    </p>
                  </div>
                </div>
              </div>

              {/* Independent Study */}
              <div className="bg-white border border-gray-100 rounded-xl p-6">
                <h2 className="text-lg font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <FileText className="w-5 h-5 text-oak-gold" />
                  Planned Absences & Independent Study
                </h2>
                <p className="text-gray-600 mb-4 text-sm">
                  If your child will be absent for <strong>2 or more consecutive days</strong> for a 
                  planned absence (family trip, religious observance, etc.), you should request an 
                  Independent Study contract.
                </p>
                <div className="bg-gray-50 rounded-xl p-5">
                  <h3 className="font-semibold text-gray-900 text-sm mb-3">How Independent Study Works:</h3>
                  <ol className="space-y-3 text-sm text-gray-600">
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-oak-blue text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">1</span>
                      <p>
                        <strong>Notify the school in advance</strong> — Contact the front office 
                        at least 5 school days before the planned absence.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-oak-blue text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">2</span>
                      <p>
                        <strong>Pick up the contract</strong> — Come to the office to sign the 
                        Independent Study agreement before the absence begins.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-oak-blue text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">3</span>
                      <p>
                        <strong>Complete the work</strong> — Your child's teacher will provide 
                        assignments to be completed during the absence.
                      </p>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="w-6 h-6 bg-oak-blue text-white rounded-full flex items-center justify-center text-xs font-bold shrink-0">4</span>
                      <p>
                        <strong>Return completed work</strong> — Submit all assignments to the 
                        teacher within one week of returning to school.
                      </p>
                    </li>
                  </ol>
                </div>
                <div className="mt-4 flex items-start gap-3 p-3 bg-amber-50 rounded-lg border border-amber-200">
                  <AlertCircle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-sm text-amber-800">
                    <strong>Important:</strong> Independent Study helps the school retain attendance 
                    funding and keeps your child on track academically. Without a contract, the 
                    absence is unexcused and the school loses funding for those days.
                  </p>
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <div className="bg-white border border-gray-100 rounded-xl p-5 sticky top-24">
                <h3 className="font-heading font-bold text-gray-900 mb-4 flex items-center gap-2">
                  <ClipboardList className="w-4 h-4 text-oak-blue" />
                  Quick Reference
                </h3>

                <div className="space-y-4 text-sm">
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Attendance Line</p>
                    <p className="text-gray-600">(530) 879-7483 ext. 2005</p>
                  </div>
                  <div>
                    <p className="font-semibold text-gray-900 mb-1">Email</p>
                    <a
                      href="mailto:attendance@blueoakcharterschool.org"
                      className="text-oak-blue hover:underline text-xs"
                    >
                      attendance@blueoak<wbr />charterschool.org
                    </a>
                  </div>
                  <hr className="border-gray-100" />

                  <div>
                    <p className="font-semibold text-gray-900 mb-2">School Hours</p>
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-gray-600">
                        <span>Grades 1-3</span>
                        <span className="font-medium">8:15 – 3:00</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>Grades 4-8</span>
                        <span className="font-medium">8:15 – 3:05</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>TK/Kindergarten</span>
                        <span className="font-medium">8:30 – 12:30</span>
                      </div>
                      <div className="flex justify-between text-gray-600">
                        <span>KinderCare</span>
                        <span className="font-medium">12:30 – 4:15</span>
                      </div>
                    </div>
                  </div>

                  <hr className="border-gray-100" />

                  <div>
                    <p className="font-semibold text-gray-900 mb-2">Key Deadlines</p>
                    <div className="space-y-2 text-xs text-gray-600">
                      <div className="flex items-start gap-2">
                        <CalendarDays className="w-4 h-4 text-oak-blue shrink-0 mt-0.5" />
                        <p>Independent Study request: <strong>5 school days</strong> advance notice</p>
                      </div>
                      <div className="flex items-start gap-2">
                        <CalendarDays className="w-4 h-4 text-oak-blue shrink-0 mt-0.5" />
                        <p>Work return deadline: <strong>1 week</strong> after returning</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
