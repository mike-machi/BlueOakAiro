import { charterCouncil, financeCommittee, parentCouncil, facilitiesCommittee } from "./governance";

export interface MeetingEntry {
  date: string;
  agendaUrl?: string;
  minutesUrl?: string;
  packetUrl?: string;
  note?: string;
  /** A monthly document slot, not a confirmed meeting date. */
  isPlaceholder?: boolean;
  /** Published MySQL attachments retain every classified packet part. */
  documents?: { id: string; url: string; label: string; type: "agenda" | "minutes" | "packet" }[];
}

export interface Committee {
  name: string;
  abbrev: string;
  color: string;
  schedule: string;
  meetings: MeetingEntry[];
}

export const previousYearCommittees: Committee[] = [
  {
    name: "Blue Oak Charter Council",
    abbrev: "BOCC",
    color: "bg-oak-blue",
    schedule: `${charterCouncil.meetingSchedule}, ${charterCouncil.meetingTime}`,
    meetings: [
      { date: "July 15, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-7-15-25.pdf", minutesUrl: "/docs/agendas-minutes/bocc/BOCC-Minutes-7-15-25.pdf", packetUrl: "/docs/agendas-minutes/bocc/BOCC-Packet-7-15-25.pdf" },
      { date: "August 21, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-8-21-25.pdf", minutesUrl: "/docs/agendas-minutes/bocc/BOCC-Minutes-8-21-25.pdf", packetUrl: "/docs/agendas-minutes/bocc/BOCC-Packet-8-21-25.pdf" },
      { date: "September 16, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-9-16-25.pdf", minutesUrl: "/docs/agendas-minutes/bocc/BOCC-Minutes-9-16-25.pdf", packetUrl: "/docs/agendas-minutes/bocc/BOCC-Packet-9-16-25.pdf" },
      { date: "October 21, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-10-21-25.pdf", minutesUrl: "/docs/agendas-minutes/bocc/BOCC-Minutes-10-21-25.pdf", packetUrl: "/docs/agendas-minutes/bocc/BOCC-Packet-10-21-25.pdf" },
      { date: "November 18, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-11-18-25.pdf", minutesUrl: "/docs/agendas-minutes/bocc/BOCC-Minutes-11-18-25.pdf", packetUrl: "/docs/agendas-minutes/bocc/BOCC-Packet-11-18-25.pdf" },
      { date: "December 3, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-12-3-25-Retreat.pdf", note: "Board Retreat/Training" },
      { date: "December 16, 2025", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-12-16-25.pdf" },
      { date: "January 7, 2026", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-1-7-26-Special.pdf" },
      { date: "January 20, 2026", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-1-20-26.pdf" },
      { date: "February 17, 2026", agendaUrl: "/docs/agendas-minutes/bocc/BOCC-Agenda-2-17-26.pdf" },
    ],
  },
  {
    name: "Blue Oak Finance Committee",
    abbrev: "BOFC",
    color: "bg-oak-green",
    schedule: `${financeCommittee.meetingSchedule}, ${financeCommittee.meetingTime}`,
    meetings: [
      { date: "July 8, 2025", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-7-8-25.pdf", minutesUrl: "/docs/agendas-minutes/bofc/BOFC-Minutes-7-8-25.pdf" },
      { date: "September 9, 2025", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-9-9-25.pdf", minutesUrl: "/docs/agendas-minutes/bofc/BOFC-Minutes-9-9-25.pdf" },
      { date: "October 15, 2025", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-10-15-25.pdf" },
      { date: "November 12, 2025", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-11-12-25.pdf" },
      { date: "December 10, 2025", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-12-10-25.pdf" },
      { date: "January 14, 2026", agendaUrl: "/docs/agendas-minutes/bofc/BOFC-Agenda-1-14-26.pdf" },
    ],
  },
];


export const currentFiscalYear = { label: "2026–2027", period: "July 1, 2026 – June 30, 2027" };

/** Explicit month labels keep the July–June order independent of browser locale. */
export const fiscalMonths = [
  "July 2026", "August 2026", "September 2026", "October 2026",
  "November 2026", "December 2026", "January 2027", "February 2027",
  "March 2027", "April 2027", "May 2027", "June 2027",
];

const currentCommittees: Committee[] = [
  ...previousYearCommittees,
  {
    name: parentCouncil.name,
    abbrev: parentCouncil.abbreviation,
    color: "bg-oak-gold",
    schedule: `${parentCouncil.meetingSchedule}, ${parentCouncil.meetingTime}`,
    meetings: [],
  },
  {
    name: facilitiesCommittee.name,
    abbrev: facilitiesCommittee.abbreviation,
    color: "bg-oak-teal",
    schedule: `${facilitiesCommittee.meetingSchedule}, ${facilitiesCommittee.meetingTime}`,
    meetings: [],
  },
];

export const committees: Committee[] = currentCommittees.map((committee) => ({
  ...committee,
  meetings: fiscalMonths.flatMap((month, index): MeetingEntry[] => {
    const expectedMonth = (index + 6) % 12;
    const expectedYear = index < 6 ? 2026 : 2027;
    const entries = committee.meetings.filter((meeting) => {
      const date = new Date(meeting.date);
      return date.getFullYear() === expectedYear && date.getMonth() === expectedMonth;
    });
    // Preserve every real meeting (including special meetings); never invent dates or links.
    return entries.length ? entries : [{ date: month, isPlaceholder: true }];
  }),
}));
