export interface CouncilMember {
  name: string;
  role: string;
  type: "parent" | "community" | "administration" | "faculty";
  termEnd?: string;
  nominated?: string;
}

export interface CommitteeInfo {
  id: string;
  name: string;
  abbreviation: string;
  description: string;
  meetingSchedule: string;
  meetingTime: string;
  contactEmail?: string;
  contactName?: string;
  functions: string[];
  members: CouncilMember[];
  howToJoin?: string;
}

export const charterCouncil: CommitteeInfo = {
  id: "charter-council",
  name: "Blue Oak Charter Council",
  abbreviation: "BOCC",
  description:
    "The Charter Council is the governing body of Blue Oak Charter School, consisting of seven elected members — three parent members and four community members. The Charter Council oversees school operations, finances, and policy in accordance with the school's charter petition.",
  meetingSchedule: "3rd Tuesday of each month",
  meetingTime: "6:00 PM",
  contactEmail: "info@blueoakcharterschool.org",
  functions: [
    "Approve the annual budget and monitor fiscal health",
    "Hire and evaluate the Executive Director",
    "Ensure compliance with the charter petition and applicable laws",
    "Set and review school policies",
    "Approve contracts and expenditures above designated thresholds",
    "Oversee facilities planning and campus improvements",
    "Support community engagement and outreach",
    "Review and approve the Local Control Accountability Plan (LCAP)",
    "Ensure transparency through open meetings and public records",
  ],
  members: [
    {
      name: "Vicki Wonacott",
      role: "Chair",
      type: "community",
      termEnd: "August 2028",
    },
    {
      name: "Trisha Artehortua",
      role: "Treasurer",
      type: "parent",
      termEnd: "August 2028",
    },
    {
      name: "Laurel Hill-Ward",
      role: "Member",
      type: "community",
      termEnd: "August 2026",
    },
    {
      name: "Lauren Cesca",
      role: "Member",
      type: "parent",
      termEnd: "August 2027",
    },
    {
      name: "Donna Kreskey",
      role: "Secretary",
      type: "community",
      termEnd: "August 2026",
    },
  ],
  howToJoin:
    "The Charter Council is currently accepting applications for open seats. If you are interested in serving, please download the application and submit it to the school office.",
};

export const financeCommittee: CommitteeInfo = {
  id: "finance-committee",
  name: "Blue Oak Finance Committee",
  abbreviation: "BOFC",
  description:
    "The Finance Committee assists the Charter Council and Executive Director in overseeing the school's financial health and fiscal operations. The committee reviews budgets, monitors expenditures, and makes recommendations to the Charter Council on financial matters.",
  meetingSchedule: "2nd Wednesday of each month",
  meetingTime: "5:00 PM",
  contactEmail: "mbuckley@blueoakcharterschool.org",
  contactName: "Maggie Buckley",
  functions: [
    "Review and recommend the annual budget for Charter Council approval",
    "Monitor revenue and expenditures throughout the fiscal year",
    "Review financial reports and audit findings",
    "Make recommendations on fiscal policies and procedures",
    "Assist in long-range financial planning",
    "Review and recommend salary schedules",
    "Ensure fiscal transparency and accountability",
  ],
  members: [
    {
      name: "Susan Domenighini",
      role: "Administration Representative",
      type: "administration",
      nominated: "August 2022",
    },
    {
      name: "Michelle Greene",
      role: "Parent Member",
      type: "parent",
      nominated: "September 2024",
    },
    {
      name: "Elizabeth Nail",
      role: "Parent Member",
      type: "parent",
      nominated: "August 2023",
    },
    {
      name: "Lauren Cesca",
      role: "Charter Council Representative",
      type: "community",
      nominated: "September 2025",
    },
    {
      name: "Nick Meier",
      role: "Faculty Representative",
      type: "faculty",
      nominated: "September 2025",
    },
    {
      name: "Angela Aguilar",
      role: "Faculty Representative",
      type: "faculty",
      nominated: "September 2025",
    },
  ],
  howToJoin:
    "The Finance Committee has four parent seats available. If you are interested in joining, please contact Maggie Buckley at the school office.",
};

export interface ParentCouncilOfficer {
  name: string;
  role: string;
  vacant?: boolean;
}

export interface GradeRepresentative {
  grade: string;
  reps: string[];
}

export const parentCouncil = {
  id: "parent-council",
  name: "Blue Oak Parent Council",
  abbreviation: "BOPC",
  description:
    "The Parent Council is the parent organization of Blue Oak Charter School. It serves as a forum for parent engagement, organizes community events and fundraisers, and provides a voice for parent perspectives in school governance.",
  meetingSchedule: "1st Tuesday of each month",
  meetingTime: "6:00 PM",
  contactEmail: "info@blueoakcharterschool.org",
  functions: [
    "Organize community-building events (Harvest Festival, May Faire, etc.)",
    "Coordinate parent volunteer efforts",
    "Facilitate communication between parents and school administration",
    "Raise funds for school programs and materials",
    "Provide parent input on school policies and programs",
  ],
  officers: [
    { name: "Michelle Greene", role: "PC Chair" },
    { name: "Michelle Witt", role: "PC Chair" },
    { name: "Amber Pierce", role: "PC Secretary" },
    { name: "", role: "PC Treasurer", vacant: true },
  ] as ParentCouncilOfficer[],
  liaisons: [
    { name: "Tim Drury", role: "Administrative Liaison" },
    { name: "Jakob Vojnovic", role: "Faculty Liaison" },
    { name: "", role: "Charter Council Liaison", vacant: true },
  ] as ParentCouncilOfficer[],
  events: [
    {
      name: "Harvest Festival",
      description:
        "A time for the Blue Oak community to come together and celebrate the bounty of Summer's end, and to build and strengthen as a community. It is also an opportunity to mark the times of longer nights and shorter days, a time when we begin to go inward and strengthen our inner life.",
    },
    {
      name: "May Faire",
      description:
        "An annual outdoor festival that ritually welcomes the Spring, traditionally celebrated by Waldorf schools throughout the world. Activities range from face-painting to child-made crafts, music & singing performances, storytelling, and the iconic children's maypole dance.",
    },
    {
      name: "Walk into Winter",
      description:
        "A special winter celebration that marks the seasonal transition and brings the community together through song, candlelight, and reflection.",
    },
  ],
  gradeRepresentatives: [
    { grade: "Kindergarten (Teacher Cheryl)", reps: ["Michelle Witt"] },
    { grade: "Kindergarten (Teacher Sheila)", reps: ["Vacant"] },
    { grade: "1st Grade", reps: ["Kate McDonald", "LeOsha Hamilton"] },
    { grade: "2nd Grade", reps: ["Hunter Hamblin", "Michelle Greene"] },
    { grade: "3rd Grade", reps: ["Brittany Jones", "Ashley Boughan"] },
    { grade: "4th Grade", reps: ["Brittany Smith", "Ashley Anaya"] },
    { grade: "5th Grade", reps: ["Kate McDonald", "Beth Kanemoto"] },
    { grade: "6th Grade", reps: ["Nick Meier", "Beth Kanemoto"] },
    { grade: "7th Grade", reps: ["Emma Todd", "Vacant"] },
    { grade: "8th Grade", reps: ["Sarah Lee", "Brandy Jellison"] },
  ] as GradeRepresentative[],
  seedSquad: {
    description: "The Seed Squad Garden Club is a vibrant and interactive program where students can connect with nature, cultivate teamwork skills, and nurture their curiosity. Through hands-on gardening activities and games, participants learn about sustainable gardening practices, explore the life cycles of plants, and develop an appreciation for the natural world.",
    schedule: "Wednesdays and Fridays",
    leaders: [
      { name: "Crystal Baska", role: "Parent Volunteer" },
      { name: "Leo Atehortua", role: "Parent Volunteer" },
    ],
  },
};

export const facilitiesCommittee = {
  name: "Blue Oak Facilities Committee",
  abbreviation: "BOFaC",
  meetingSchedule: "3rd Tuesday of each month",
  meetingTime: "5:00 PM",
};

export const advisoryTeams = [
  {
    name: "Pedagogical Team",
    description:
      "Guides the school's instructional approach, ensuring alignment with Waldorf-inspired pedagogy and state standards.",
  },
  {
    name: "Leadership Team",
    description:
      "Collaborates with the Executive Director on school-wide decisions, strategic planning, and operational priorities.",
  },
  {
    name: "Facilities & Safety Committee",
    abbreviation: "BOFaC",
    description:
      "Oversees campus maintenance, improvement projects, safety protocols, and long-term facilities planning.",
  },
];
