import { Outlet } from "react-router-dom";
import Header from "./Header";
import Footer from "./Footer";
import EnrollmentBanner from "./EnrollmentBanner";

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="sticky top-0 z-40">
        <Header />
        <EnrollmentBanner />
      </div>
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
