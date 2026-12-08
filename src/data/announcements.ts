export interface Announcement {
  id: string;
  title: string;
  description: string;
  date: string;
  category: "news" | "event" | "announcement" | "achievement";
  link?: string;
  pinned?: boolean;
}

// Announcements shown on the homepage.
// NOTE: Items below are drawn from verifiable, public Blue Oak developments.
// For the freshest day-to-day posts, families are pointed to the school Facebook page.
// ⚠️ Time-sensitive dates (enrollment window, celebrations) will need periodic review.

export const announcements: Announcement[] = [
  {
    id: "campus-2026",
    title: "A New Permanent Home for Blue Oak",
    description:
      "We're growing! Blue Oak has announced plans for a new permanent campus on nearly 2.5 acres — a nature-focused home for our students, supported by Measure K. Architectural planning is underway.",
    date: "2025-06-10",
    category: "news",
    pinned: true,
  },
  {
    id: "enroll-2026-27",
    title: "2026–2027 Enrollment Opens December 15",
    description:
      "Applications for the 2026–2027 school year open December 15, 2025 for grades TK–8. Submit a Student Interest Form to begin — if applications exceed available seats, placement is by random-draw lottery.",
    date: "2025-11-15",
    category: "announcement",
    link: "/enrollment/info",
  },
  {
    id: "25-years",
    title: "Celebrating 25 Years of Blue Oak",
    description:
      "2001–2026 marks 25 years of Waldorf-inspired public education in Chico. Thank you to the families, faculty, and community who have helped our students grow — head, heart, and hands — for a quarter century.",
    date: "2025-09-01",
    category: "achievement",
  },
  {
    id: "school-tours",
    title: "Campus Tours Now Scheduling",
    description:
      "Curious about the Blue Oak experience? Prospective families are welcome to visit and see our Waldorf-inspired classrooms in action. Tours are optional but a wonderful way to get to know our community.",
    date: "2025-10-20",
    category: "event",
    link: "/enrollment/tours",
  },
];

/*
 * CONTENT TRACKING LOG:
 * =====================
 * Items moved from homepage:
 * - "Schools Out for Summer" graphic banner (seasonal — omitted, replaced with structured announcements)
 * - El Dorado CharterSELPA link (moved to Resources section, not homepage material)
 * - Middle School Transition Presentation link (moved to Resources > Parent Resources)
 * 
 * Items flagged as potentially time-sensitive:
 * - "5th Graders Are Famous" billboard announcement — unclear if still current
 * - "Last Day of School" — relevant for May/June 2025, will need removal after summer
 * - Enrollment open — ongoing, but dates will change for 2026-2027 cycle
 */
