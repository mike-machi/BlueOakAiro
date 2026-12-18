import { BrowserRouter, Routes, Route } from "react-router-dom";
import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import Layout from "./components/layout/Layout";
import { PublicContentProvider } from "./lib/PublicContentProvider";
import HomePage from "./pages/HomePage";
import OurSchoolPage from "./pages/OurSchoolPage";
import WhyChoosePage from "./pages/WhyChoosePage";
import WaldorfEducationPage from "./pages/WaldorfEducationPage";
import EnrollmentPage from "./pages/EnrollmentPage";
import SchoolToursPage from "./pages/SchoolToursPage";
import ContactPage from "./pages/ContactPage";
import KindergartenPage from "./pages/KindergartenPage";
import WhyKindergartenPage from "./pages/WhyKindergartenPage";
import FacultyStaffPage from "./pages/FacultyStaffPage";
import CharterCouncilPage from "./pages/CharterCouncilPage";
import FinanceCommitteePage from "./pages/FinanceCommitteePage";
import ParentCouncilPage from "./pages/ParentCouncilPage";
import CouncilsCommitteesPage from "./pages/CouncilsCommitteesPage";
import ReportsPoliciesPage from "./pages/ReportsPoliciesPage";
import AgendasMinutesPage from "./pages/AgendasMinutesPage";
import StudentResourcesPage from "./pages/StudentResourcesPage";
import ParentResourcesPage from "./pages/ParentResourcesPage";
import CounselingCrisisPage from "./pages/CounselingCrisisPage";
import AfterSchoolPage from "./pages/AfterSchoolPage";
import AttendancePage from "./pages/AttendancePage";
import CalendarPage from "./pages/CalendarPage";
import DonatePage from "./pages/DonatePage";
import ArchivedMeetingsPage from "./pages/ArchivedMeetingsPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import AdminLayout from "./admin/AdminLayout";
import AdminAuthGuard from "./admin/components/AdminAuthGuard";
import LoginPage from "./admin/pages/LoginPage";
import DashboardPage from "./admin/pages/DashboardPage";
import StaffManagerPage from "./admin/pages/StaffManagerPage";
import AnnouncementsManagerPage from "./admin/pages/AnnouncementsManagerPage";
import MeetingsManagerPage from "./admin/pages/MeetingsManagerPage";
import CouncilManagerPage from "./admin/pages/CouncilManagerPage";
import SetupPage from "./admin/pages/SetupPage";
import AdministratorsPage from './admin/pages/AdministratorsPage';
import AccountSecurityPage from './admin/pages/AccountSecurityPage';
import AccountSetupPage from './admin/pages/AccountSetupPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
}

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <Routes>
        <Route element={<PublicContentProvider><Layout /></PublicContentProvider>}>
          <Route path="/" element={<HomePage />} />
          {/* About */}
          <Route path="/about/our-school" element={<OurSchoolPage />} />
          <Route path="/about/why-choose" element={<WhyChoosePage />} />
          <Route path="/about/faculty-staff" element={<FacultyStaffPage />} />
          <Route path="/about/reports-policies" element={<ReportsPoliciesPage />} />
          {/* Academics */}
          <Route path="/academics/waldorf-education" element={<WaldorfEducationPage />} />
          <Route path="/academics/kindergarten" element={<KindergartenPage />} />
          <Route path="/academics/why-kindergarten" element={<WhyKindergartenPage />} />
          {/* Enrollment */}
          <Route path="/enrollment/info" element={<EnrollmentPage />} />
          <Route path="/enrollment/tours" element={<SchoolToursPage />} />
          {/* Community */}
          <Route path="/community/charter-council" element={<CharterCouncilPage />} />
          <Route path="/community/finance-committee" element={<FinanceCommitteePage />} />
          <Route path="/community/parent-council" element={<ParentCouncilPage />} />
          <Route path="/community/councils-committees" element={<CouncilsCommitteesPage />} />
          <Route path="/community/agendas-minutes" element={<AgendasMinutesPage />} />
          <Route path="/community/agendas-minutes/archive/:year" element={<ArchivedMeetingsPage />} />
          {/* Resources */}
          <Route path="/resources/parents" element={<ParentResourcesPage />} />
          <Route path="/resources/students" element={<StudentResourcesPage />} />
          <Route path="/resources/counseling" element={<CounselingCrisisPage />} />
          <Route path="/resources/after-school" element={<AfterSchoolPage />} />
          <Route path="/resources/attendance" element={<AttendancePage />} />
          <Route path="/resources/calendar" element={<CalendarPage />} />
          {/* Support */}
          <Route path="/support/donate" element={<DonatePage />} />
          {/* Contact */}
          <Route path="/contact" element={<ContactPage />} />
          {/* Catch-all */}
          <Route path="*" element={<PlaceholderPage />} />
        </Route>
        {/* Admin CMS (not wrapped in the public Layout) */}
        <Route path="/admin/login" element={<LoginPage />} />
        <Route path="/admin/account-setup" element={<AccountSetupPage />} />
        <Route path="/admin" element={<AdminAuthGuard />}>
          <Route element={<AdminLayout />}>
            <Route index element={<DashboardPage />} />
            <Route path="staff" element={<StaffManagerPage />} />
            <Route path="announcements" element={<AnnouncementsManagerPage />} />
            <Route path="meetings" element={<MeetingsManagerPage />} />
            <Route path="councils" element={<CouncilManagerPage />} />
            <Route path="setup" element={<SetupPage />} />
            <Route path="administrators" element={<AdministratorsPage />} />
            <Route path="my-password" element={<AccountSecurityPage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
