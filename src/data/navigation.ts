export interface NavItem {
  label: string;
  href: string;
  children?: NavItem[];
  external?: boolean;
  description?: string;
}

export const navigation: NavItem[] = [
  {
    label: "About",
    href: "/about",
    children: [
      { label: "Our School", href: "/about/our-school", description: "Vision, mission, history & values" },
      { label: "Why Choose Blue Oak?", href: "/about/why-choose", description: "What makes us different" },
      { label: "Faculty & Staff", href: "/about/faculty-staff", description: "Meet our dedicated team" },
      { label: "Reports & Policies", href: "/about/reports-policies", description: "SARC, LCAP, board policies" },
      { label: "Contact Us", href: "/contact", description: "Get in touch" },
    ],
  },
  {
    label: "Academics",
    href: "/academics",
    children: [
      { label: "Waldorf Education", href: "/academics/waldorf-education", description: "Our educational approach" },
      { label: "Kindergarten Program", href: "/academics/kindergarten", description: "Ages 4-6 program details" },
      { label: "Why Choose Blue Oak Kindergarten?", href: "/academics/why-kindergarten", description: "The kindergarten difference" },
    ],
  },
  {
    label: "Enrollment",
    href: "/enrollment",
    children: [
      { label: "Enrollment Info", href: "/enrollment/info", description: "How to enroll your child" },
      { label: "School Tours", href: "/enrollment/tours", description: "Visit our campus" },
    ],
  },
  {
    label: "Community",
    href: "/community",
    children: [
      { label: "Charter Council", href: "/community/charter-council", description: "Governing body (BOCC)" },
      { label: "Finance Committee", href: "/community/finance-committee", description: "Budget oversight (BOFC)" },
      { label: "Parent Council", href: "/community/parent-council", description: "Parent leadership (BOPC)" },
      { label: "Councils & Committees", href: "/community/councils-committees", description: "All governance bodies" },
      { label: "Agendas & Minutes", href: "/community/agendas-minutes", description: "Meeting documents 2026-2027" },
    ],
  },
  {
    label: "Resources",
    href: "/resources",
    children: [
      { label: "Parent Resources", href: "/resources/parents", description: "Information for families" },
      { label: "Student Resources", href: "/resources/students", description: "Tools for student success" },
      { label: "Counseling & Crisis", href: "/resources/counseling", description: "Support services" },
      { label: "After School Programs", href: "/resources/after-school", description: "Extended day programs" },
      { label: "Attendance & Absences", href: "/resources/attendance", description: "Reporting absences" },
      { label: "Calendar & Events", href: "/resources/calendar", description: "School calendar" },
      { label: "Student Records Request", href: "https://forms.gle/VELtGHhADCk5Dy256", external: true, description: "Request student records" },
    ],
  },
  {
    label: "Support",
    href: "/support",
    children: [
      { label: "Donate Today", href: "/support/donate", description: "Support our school" },
      { label: "Spirit Store", href: "https://www.bonfire.com/store/blue-oak/", external: true, description: "Blue Oak merchandise" },
    ],
  },
];

export const quickLinks = {
  phone: "(530) 879-7483",
  fax: "(530) 879-7490",
  email: "info@blueoakcharterschool.org",
  address: "2485 Apodaca Place, Chico, CA 95928",
  interestForm: "https://docs.google.com/forms/d/e/1FAIpQLSeKEAIfZdvR4TnWW5ALyjUB0b_gHxfreVuFrtN3w1J4XdDVSQ/viewform",
  social: {
    facebook: "https://www.facebook.com/blueoakcharterschool/",
    youtube: "https://www.youtube.com/channel/UCxX8Izmfo4-dRaGimWYvZDg/",
    instagram: "https://www.instagram.com/blueoakcharterschoolchico/",
    linkedin: "https://www.linkedin.com/company/blue-oak-charter-school",
    tiktok: "https://www.tiktok.com/@theblueoakcs?_r=1&_t=ZP-9Bxvnv6BlVv",
  },
  employment: "https://www.edjoin.org/Home/Jobs?keywords=Blue%20Oak%20Charter%20School",
};
