import Hero from "../components/home/Hero";
import ValuePillars from "../components/home/ValuePillars";
import MissionBar from "../components/home/MissionBar";
import EnrollmentSteps from "../components/home/EnrollmentSteps";
import Announcements from "../components/home/Announcements";
import PhotoMosaic from "../components/home/PhotoMosaic";
import SchoolWelcome from "../components/home/SchoolWelcome";
import Testimonials from "../components/home/Testimonials";
import CTABanner from "../components/home/CTABanner";

export default function HomePage() {
  return (
    <>
      <Hero />
      <ValuePillars />
      <MissionBar />
      <EnrollmentSteps />
      <Announcements />
      <SchoolWelcome />
      <PhotoMosaic />
      <Testimonials />
      <CTABanner />
    </>
  );
}
