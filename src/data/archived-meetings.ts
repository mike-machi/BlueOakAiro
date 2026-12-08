import { previousYearCommittees } from "./meeting-documents";

// Archive data for Agendas & Minutes
// NOTE: The archive metadata/links below are restored, but the actual PDF files
// in /public/docs/archive/ were removed to save space. Add the PDFs back to that
// folder later — the links here already point to the correct paths.
// The 2025/2026 PDFs remain available locally in /docs/agendas-minutes/.

export interface ArchivedMeetingLink {
  url: string;
  label: string;
}

export interface ArchivedMeeting {
  date: string;
  note?: string;
  agendaUrls?: ArchivedMeetingLink[];
  minutesUrls?: ArchivedMeetingLink[];
  packetUrls?: ArchivedMeetingLink[];
}

export interface ArchivedCommittee {
  name: string;
  abbrev: string;
  meetings: ArchivedMeeting[];
}

export interface ArchivedYear {
  year: string;
  committees: ArchivedCommittee[];
}

export const archivedYears: ArchivedYear[] = [
  {
    year: "2025/2026",
    committees: previousYearCommittees.map((committee) => ({
      name: committee.name,
      abbrev: committee.abbrev,
      meetings: committee.meetings.map((meeting) => ({
        date: meeting.date,
        note: meeting.note,
        agendaUrls: meeting.agendaUrl ? [{ url: meeting.agendaUrl, label: "View" }] : undefined,
        minutesUrls: meeting.minutesUrl ? [{ url: meeting.minutesUrl, label: "View" }] : undefined,
        packetUrls: meeting.packetUrl ? [{ url: meeting.packetUrl, label: "View" }] : undefined,
      })),
    })),
  },
  {
    "year": "2024/2025",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "July 23, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-AGENDA-7-23-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_BOCC-Regular-Meeting-Apprpved-Minutes-7-23-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-AGENDA-PACKET-PART-1-7-23-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-07_BOCC-PACKET-PART-2-7-23-24.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "August 27, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-08_BOCC-AGENDA-8-27-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_BOCC-Regular-Meeting-Approved-Minutes-8-27-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-08_BOCC-PACKET-PART-1-8-27-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-08_BOCC-PACKET-PART-2-8-27-24.pdf",
                "label": "View (Part 2)"
              },
              {
                "url": "/docs/archive/2024-08_BOCC-PACKET-PART-3-8-27-24.pdf",
                "label": "View (Part 3)"
              },
              {
                "url": "/docs/archive/2024-08_BOCC-PACKET-PART-4-8-27-24.pdf",
                "label": "View (Part 4)"
              }
            ]
          },
          {
            "date": "September 17, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_BOCC-AGENDA-9-17-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_BOCC-Regular-Meeting-Approved-Minutes-9-17-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-09_BOCC-AGENDA-PACKET-9-17-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 3, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-10_Special-Facilities-Committee-BOCC-Joint-Meeting-Agenda-10-3-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-09_Meeting-Minutes-Faciilities-10_3_24.docx.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 15, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-11_BOCC-Regular-Meeting-Agenda-10-15-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_BOCC-Regular-Meeting-Approved-Minutes-10-15-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-12_BOCC-PACKET-PART-1-10-15-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-12_BOCC-PACKET-PART-2-10-15-24.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "October 29, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-10_Special-BOCC-Meeting-Agenda-10-29-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_Special-BOCC-Meeting-Approved-Minutes-10-29-24-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 19, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-12_BOCC-AGENDA-11-19-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_BOCC-Regular-Approved-Minutes-11-19-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-12_BOCC-AGENDA-PACKET-PART-1-11-19-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-12_BOCC-AGENDA-PACKET-PART-2-11-19-24.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "December 2, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-12_Special-BOCC-Meeting-Agenda-12-2-24-.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_Special-BOCC-Meeting-Approved-Minutes-12-2-24-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 17, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-12_BOCC-Regular-Meeting-Agenda-12-17-24-.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOCC-Regular-Meeting-Approved-Minutes-12-17-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-12_BOCC-AGENDA-PARTIAL-PACKET-1.pdf",
                "label": "View (Part 1)"
              }
            ]
          },
          {
            "date": "January 21, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-02_BOCC-Regular-Meeting-Agenda-1-21-25-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOCC-Regular-Meeting-Approved-Minutes-1-21-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-04_BOCC-AGENDA-PARTIAL-PACKET-1-21-25-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 25, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-02_BOCC-AGENDA-2-25-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOCC-Regular-Meeting-Approved-Minutes-2-25-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-02_BOCC-AGENDA-PACKET-2-25-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 25, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-03_BOCC-Regular-Meeting-Agenda-3-25-25-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Regular-Meeting-Approved-Minutes-3-25-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-03_BOCC-AGENDA-PACKET-3-25-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 15, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-04_BOCC-Regular-Meeting-Agenda-4-15-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Regular-Meeting-Approved-Minutes-4-15-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-AGENDA-PACKET-PT1-4-15-25-1.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-06_BOCC-AGENDA-PACKET-PT2-4-15-25-1.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "April 22, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_BOCC-BOFaC-Joint-Special-Meeting-Agenda-4-22-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Special-Joint-Meeting-with-BOFaC-Approved-Minutes-4-22-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 20, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_BOCC-Regular-Meeting-Agenda-5-20-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Regular-Approved-Minutes-5-20-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-05_BOCC-AGENDA-PACKET-PART-1-5-20-25.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-05_BOCC-PACKET-PART-2-5-20-25.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "June 13, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Special-Meeting-Agenda-6-13-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-09_BOCC-Special-Meeting-Approved-Minutes-6-13-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_LCAP-BOCC-Meeting-6-13-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 17, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-Regular-Meeting-Agenda-6-17-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-09_BOCC-Regular-Meeting-Apporved-Minutes-6-17-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_BOCC-AGENDA-PACKET-PART-1-6-17-25.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-06_BOCC-PACKET-PART-2-6-17-25.pdf",
                "label": "View (Part 2)"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "July 9, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-07_BOFC-Agenda-7-9-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_BOFC-Approved-Minutes-7-9-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-07_BOFC-7-9-24-AGENDAPACKET.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 12, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-08_BOFC-Agenda-8-12-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_BOFC-Approved-Minutes-8-12-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-09_BOFC-AGENDA-PACKET-PART-1-8-12-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-09_BOFC-AGENDA-PACKET-PART-2-8-12-14.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "September 10, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_BOFC-Agenda-9-10-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_BOFC-Approved-Minutes-9-10-24-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-09_BOFC-AGENDA-PACKET-9-10-2400287620240910151625.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 8, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-10_BOFC-AGENDA-only-10-8-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-01_BOFC-Approved-Minutes-10-08-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-10_BOFC-AGENDA-PACKET-10-8-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 12, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-11_BOFC-Agenda-11-12-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Approved-Minutes-11-12-24-pdf.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-AGENDA-PACKET-11-12-24-pdf.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 10, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-12_BOFC-Agenda-12-10-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Approved-Minutes-12-10-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-12-10-24-AGENDAPACKET.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 14, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-01_BOFC-Agenda-1-14-24-final.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Approved-Minutes-1-14-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-1-14-25-AGENDAPACKET.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 11, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-02_BOFC-Agenda-2-11-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Approved-Minutes-2-11-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Approved-Minutes-1-14-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 12, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Agenda-3-11-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-07_BOFC-Approved-Minutes-3-12-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_BOFC-AGENDA-PACKET-3-11-25.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-06_CCSPP-GRANT.pdf",
                "label": "View (Part 2) ccspp grant"
              }
            ]
          },
          {
            "date": "April 8, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-04_BOFC-Agenda-4-8-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-07_BOFC-Approved-Minutes-4-8-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_BOFC-AGENDA-PACKET-4-8-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 20, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_BOFC-Agenda-5-20-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-07_BOCC-Regular-Approved-Minutes-5-20-25-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-05_BOFC-AGENDA-PACKET-5-20-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 10, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-06_BOFC-Agenda-6-10-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-07_BOFC-Approved-Minutes-6-10-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-06_BOFC-AGENDA-PACKET-1-6-10-25.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-06_BOFC-AGENDA-PACKET-2-6-10-25.pdf",
                "label": "View (Part 2)"
              },
              {
                "url": "/docs/archive/2025-06_BOFC-AGENDA-PACKET-3-6-10-25.pdf",
                "label": "View (Part 3)"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "September 10, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_September-10-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 1, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_October-1-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 5, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2026-02_November-5-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 3, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-12_December-3-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 7, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2026-02_January-7-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 4, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-02_February-4-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 4, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-03_March-4-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 1, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2026-02_April-1-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 19, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2026-02_May-19-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 3, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2026-02_June-3-2025-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Facilities Committee",
        "abbrev": "BOFaC",
        "meetings": [
          {
            "date": "July 2, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-06_Blue-Oak-Facilities-Committee-Agenda-7-2-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_Facilities-Committee-Meeting-Minutes-BOFaC-7_2_24-6-PM-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-06_BOFaC-PACKET-7-2-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 1, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-08_Facilities-Committee-Meeting-Agenda-August-1-2024.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-11_BOFaC-Meeting-Minutes-8-1-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 15, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-08_Facilities-Committee-Agenda-8-15-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_Facilities-Committee-Approved-Minutes-8-15-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 10, 2024 Special Presentation",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_BOFaC-Facilities-Committee-Agenda-9-10-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-10_Meeting-Minutes-Facilities-for-9_10_24-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-10_Rudolf-Steiner-Schools_-Education-Design.pdf",
                "label": "View"
              },
              {
                "url": "/docs/archive/2024-10_New-Campus-Basic-Needs.pdf",
                "label": "View (Part 2)"
              },
              {
                "url": "/docs/archive/2024-10_Rudolf-Steiner-Schools_-Education-Design.pdf",
                "label": "View (Part 1)"
              }
            ]
          },
          {
            "date": "September 16, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-09_BOFaC-AGENDA-9-16-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-09_BOFaC-AGENDA-PACKET-9-16-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 3, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-10_Special-Facilities-Committee-BOCC-Joint-Meeting-Agenda-10-3-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_Facilities-Committee-Approved-Minutes-10-3-25.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2025-02_BOFaC-10-3-24-AGENDA-PACKET-Part1.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2025-02_BOFaC-10-3-24-AGENDA-PACKET-Part2.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "October 22, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-10_Special-Facilities-Committee-Meeting-Agenda-10-22-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 6, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-11_Special-Facilities-Committee-Meeting-Agenda-11-6-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 10, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-01_Special-Facilities-Committee-Meeting-Agenda-12-10-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 28, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-01_Facilities-Committee-Meeting-Agenda-1-28-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 11, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-02_Facilities-Committee-Meeting-Agenda-2-11-25-updated.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 1, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-12_Facilities-Committee-Approved-Minutes-4-1-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_Facilities-Committee-Approved-Minutes-4-1-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 8, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_Facilities-Committee-Meeting-Agenda-4-8-25-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_Meeting-Minutes-Facilites-4_8_25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 22, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_BOCC-BOFaC-Joint-Special-Meeting-Agenda-4-22-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_BOCC-Special-Joint-Meeting-with-BOFaC-Approved-Minutes-4-22-25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 13, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-05_Facilities-Committee-Meeting-Agenda-5-13-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_Meeting-Minutes-Facilites-5_13_25.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 10, 2025",
            "agendaUrls": [
              {
                "url": "/docs/archive/2025-06_Facilities-Committee-Meeting-Agenda-6-10-25.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2025-12_June-10-Facilities-Committee-Minutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "year": "2023/2024",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "July 12th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-07_BOCC-07.12.23-Special-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOCC-07.12.23-Special-Meeting-Minutes-Approved-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-07_BOCC-07.12.23-Special-Packet.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 29th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-08_BOCC-Agenda-8-29-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOCC-Regular-Meeting-Approved-Minutes-8-29-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_BOCC-PACKET-8-29-23-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 19th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-09_BOCC-Agenda-9-19-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOCC-REGULAR-MEETING-APPROVED-MINUTES-9-19-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_BOCC-PACKET-9-19-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 17th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-10_BOCC-Agenda-Regular-Meeting-10-17-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_BOCC-Regular-Meeting-Approved-Minutes-10-17-23-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_BOCC-PACKET-10-17-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 14th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Special-Meeting-Agenda-11-14-23-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Special-Meeting-Approved-Minutes-11-14-23-2.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 28th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-11_BOCC-REGULAR-MEETING-AMENDED-AGENDA-11-28-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_BOCC-Regular-Meeting-Minutes-11-28-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-11_BOCC-PACKET-PART-11-28-23-PART-1.pdf",
                "label": "View Part 1"
              },
              {
                "url": "/docs/archive/2023-11_BOCC-PACKET-11-28-23-PART-2.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "December 19th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-01_BOCC-Regular-Meeting-Agenda-12-19-23-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_BOCC-Regular-Meeting-Approved-Minutes-12-19-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-01_BOCC-PACKET-12-19-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 22nd, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-01_BOCC-Regular-Meeting-Agenda-1-22-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Regular-Meeting-Approved-Minutes-1-22-24.docx.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-MEETING-PACKET-1-22-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 20th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Regular-Meeting-Agenda-2-20-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Regular-Meeting-Approved-Minutes-2-20-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-2-20-24-PACKET-PART-1.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-04_BOCC-2-20-24-PACKET-PART-1.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "March 26th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_BOCC-AGENDA-3-26-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-05_BOCC-Regular-Meeting-Approved-Minutes-3-26-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-PACKET-3-26-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 16th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOCC-Regular-Meeting-Agenda-4-16-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-Regular-Meeting-Approved-Minutes-4-16-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-05_BOCC-4-16-24-AGENDA-PACKET-PART-1-1.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-05_BOCC-4-16-24-PACKET-PART-2-1.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "May 8, 2024View",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-05_BOCC-Special-Meeting-Agenda-5-8-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-Special-Meeting-Approved-Minutes-5-8-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-05_Special-BOCC-AGENDA-PACKET-5-8-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 21, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-05_BOCC-Regular-Meeting-Agenda-5-21-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-Regular-Meeting-Approved-Minutes-5-21-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-05_BOCC-AGENDA-PACKET-5-21-24-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 18, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-06_BOCC-Regular-Meeting-Agenda-6-18-24-.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-Regular-Meeting-Approved-6-18-24-.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-06_BOCC-PARTIAL-PACKET-6-18-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-06_BOCC-PACKET-PART-2-6-18-24.pdf",
                "label": "View (Part 2)"
              }
            ]
          },
          {
            "date": "June 18, 2024 (retreat)",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-06_BOCC-Retreat-Special-Meeting-Agenda-6-18-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-Retreat-Special-Meeting-Approved-Minutes-6-18-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 21, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-06_BOCC-Special-Meeting-Agenda-6-21-24-1-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-06_BOCC-SPECIAL-MEETING-PACKET-6-21-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "July 23, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-AGENDA-7-23-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-07_BOCC-AGENDA-PACKET-PART-1-7-23-24.pdf",
                "label": "View (Part 1)"
              },
              {
                "url": "/docs/archive/2024-07_BOCC-PACKET-PART-2-7-23-24.pdf",
                "label": "View (Part 2)"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "July 11th, 2023",
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOFC-REGULAR-MEETING-APPROVED-MINUTES-07-11-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-07_BOFC-07.11.23-Packet.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 8th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-08_BOFC-AGENDA-8-8-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOFC-Regular-Meeting-Approved-Minutes-8-8-23.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-11_BOFC-PACKET-8-8-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 12th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-09_BOFC-9-12-23-AGENDA.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-11_BOFC-9-12-23-Approved-Minutes-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-09_BOFC-9-12-23-AGENDA.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 10th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-10_BOFC-Agenda-10-10-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-01_BOFC-Approved-Minutes-10-10-23-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_PACKET-FINANCE-10-10-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 14th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-01_BOFC-AGENDA-11-14-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-Meeting-Approved-Minutes-11-14-23-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 16th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-Agenda-1-16-24-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-1-16-24-APPROVED-MINUTES-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 12th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-Agenda-3-12-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-06_BOFC-Approved-Minutes-3-12-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-PACKET-3-12-24-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 9, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-Agenda-4-9-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-06_BOFC-Approved-Minutes-4-9-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOFC-AGENDA-PACKET-4-9-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 14, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-05_BOFC-Agenda-5-14-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOFCApproved-Minutes-5-14-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-06_BOFC-AGENDA-PACKET-5-14-24.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 11, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-06_BOFC-Agenda-6-11-24.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_BOFC-Approved-Minutes-6-11-24.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-06_BOFC-PACKET-6-11-24.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "September 12th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC-9-12-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-01_BOPC-APPROVED-MINUTES-9-12-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 3rd, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC-10-3-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_PC-10-3-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 7th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC-11-7-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_PC-11-7-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 5th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC-12-5-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_PC-12-5-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 23rd, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC1-23-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_PC-1-23-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 6th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_PC-2-6-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_PC-Approved-February-6-2024-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 5th, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_March-5-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_Approved-March-5-2024-PC-Mtg-Minutes-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 2nd, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_April-2-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_Approved-April-2-2024-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 7, 2024",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-05_May-7-2024-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-07_Approved-May-7-2024-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "August 3rd, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-07_Facilities-Committee-Meeting-8-3-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_Facilities-Committee-Meeting-Approved-Minutes-8-3-23.docx.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-08_Potential-Funding-Partners-For-Building.pdf",
                "label": "View"
              },
              {
                "url": "/docs/archive/2023-08_Potential-Funding-Partners-For-Building.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 7th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-10_BO-Facilities-Committee-Draft-Minutes-9_7_2023.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_Facilities-Committee-Approved-Minutes-9_7_2023.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-08_Potential-Funding-Partners-For-Building.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 5th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-10_Facilities-Agenda-10-5-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_Facilities-Committee-Regular-Meeting-Approved-Minutes-10-5-23-wp.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_BO-FACILITY-COMMITTEE-MEETING-PACKET-10-5-23-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 2nd, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-10_BOFAC-AGENDA-11-2-23.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-04_Facilities-Committee-Approved-Minutes-November-2-2023-wp.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-10_BOFAC-PACKET-11-2-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 18th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_BOFC-12-18-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_BOFC-12-18-Minutes.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2024-04_BOFaC-PACKET-12-18-23.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 1st, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-04_Facilities-Committee-Special-Meeting-Agenda-February-1-2024-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2024-03_BOFC-2-1-Meeting-Notes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 7th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2024-03_BOFC-3-7.pdf",
                "label": "View"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "year": "2022/2023",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "September 20th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-09_09.20.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-09_09.20.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-09.20.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 30th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-09_09_30_22-Special-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-09_09.30.22-Special-Mtg-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-09.30.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 18th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-10_10.18.22-BOCC-Agenda-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-10_10.18.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-10.18.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 1st, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-11_11_01_22-Special-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-11_11.01.22-Special-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-11.01.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 15th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-11_11.15.22-BOCC-Agenda-.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-11_11.15.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-11.15.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 14th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-12_12.14-BOCC-Agenda-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-01_12.14-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-12.14.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 17th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-01_01.17.23-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-01_01.17.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-03_01.17.23-BOCC-Minutes-1-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 28th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-02_02.28.23-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-02_02.28.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-03_02.28.23-BOCC-Minutes-1-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 21st, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-03_03.21.23-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-03_03.21.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-05_03.21.23-BOCC-Minutes-1-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 18th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-04_04.18.23-BOCC-Agenda-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-04_04.18.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 24th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-05_05.24.23-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-05_05.24.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 20th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-06_06.20.23-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-06_06.20.23-BOCC-Packet.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "September 13th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-10_09.13.22-BOFC-Agenda-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-10_09.13.22-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_09.13.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 11th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-10_10.11.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-10_10.11.122-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_10.11.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 8th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-11_11.08.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-11_11.08.22-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_11.08.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 15th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-11_11.15.22-Special-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-11_11.15.22-Special-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_11.15.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 13th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-12_12.13-BOFC-Agenda-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-01_12.13-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_12.13.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 10th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-01_01_10_23-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-01_01_10_23-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-03_01.10.23-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 14th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-02_02.14.23-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-02_02.14.23-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-03_02.14.23-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 20th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-03_03.20.23-Special-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-03_03.20.23-Special-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-05_05.20.23-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 11th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-04_04.11.23-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-04_04.11.23-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-05_04.11.23-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 9th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-05_05.09.23-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-05_05.09.23-BOFC-Packet.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 13th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-06_06.13.23-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-06_06.13.23-BOFC-Packet-1.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "September 6th, 2022 (Rescheduled to Sept. 14th)",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-09_Sept-6-PC-Mtg-2022-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-10_APznzaZa-zzAjoQSgaCsYpTIdHj134tCGQUop5A-aFZOH6PaW8qxGwxRXuleBGjebGAgI0TUiodvAxoESWksX5IsNTUrDxv9cSxzQVC_vW9ue_PPYcUijgos6R2_9rzk1c0nKWVCPU1fXbgAEcgQekFdpqR_bfjAOEp8.pdf",
                "label": "View (6th)"
              },
              {
                "url": "/docs/archive/2022-10_Approved-Sept-14-2022-PC-Mtg-Minutes.pdf",
                "label": "View (14th)"
              }
            ]
          },
          {
            "date": "October 4th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-09_Oct-4-2022-PC-Mtg.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-11_Approved-Oct-4-2022-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 1st, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-10_November-1-2022-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-12_Approved-Nov-1-2022-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 6th, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-01_December-6-2022-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-01_Approved-December-6-2022-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 3rd, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-01_Jan-PC-2023.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-04_Approved-January-3-2023-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 7th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-02_February-7-2023-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-03_Approved-February-7-2023-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 7th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-03_March-7-2023-PC-Mtg-Agenda-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-04_Approved-March-7-2023-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 4th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-04_April-4-2023-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-05_Approved-April-4-2023-PC-Mtg-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 2nd, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-04_May-2-2023-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-05_Approved-May-2-2023-PC-Mtg-minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 15th, 2023",
            "agendaUrls": [
              {
                "url": "/docs/archive/2023-05_May-15-2023-PC-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2023-05_Approved-May-15-2023-PC-Mtg_Minutes_v2.pdf",
                "label": "View"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "year": "2021/2022",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "September 21, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-09_09.21-BOCC-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-09_09.21-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-10_09.21.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 14, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-10_10_14-Special-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-10_10.14.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 19, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-10_10.19-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-10_10.19-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-03_10.19.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 16, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-11_11.16-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-11_11.16-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-03_11.16.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 15, 2021 (Special)",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-12_12.15-Special-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-12_12.15-Special-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-03_12.15.21-Signed-Special-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 15, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-12_12.15-BOCC-Agenda-2.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-12_12.15-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-03_12.15.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 18, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-01_01.18-Regular-BOCC-Agenda-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-01_001.18-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-04_01.18.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 15, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-02_02.15-BOCC-Regular-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-02_02.15-BOCC-Regular-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-04_02.15.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 7, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-03_03.07-Special-BOCC-Mtg-Google-Docs.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-03_03.07-Special-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_03.07.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 22, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-03_03.22.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-03_03.22.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-05_03.22.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 19, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-04_04.19-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-04_04.19-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_04.19.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 17, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-05_05.17.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-05_05.17.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_05.17.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 24, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-05_05.24-Special-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-05_05.24-Special-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_05.24.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 21, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-06_06.21.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-06_06.21.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_06.21.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "July 19, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-07_07.19.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-07_07.19.22-BOCC-Packet-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-09_07.19.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 10, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-08_08.10.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-08_08.10.22-BOCC-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-08.10.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 31, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-08_08.31.22-BOCC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-08_08.31.22-BOCC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_BOCC-08.31.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "September 14, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-09_09.14-BOFC-Agenda-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-09_09.14-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-10_09.14.21-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 12, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-10_10.12-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-10_10.12-Packet-1.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-01_10.12.21-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 9, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-11_11.09-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-11_11.09-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-01_11.09.21-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 14, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-12_12.14-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-12_12.14-BOFC-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-01_12.14.21-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 11, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-01_01.11-BOFC-Agenda-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-01_BOFC-Updated-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-02_01.11.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 8, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-02_02.08-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-02_02.08-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-04_02.08.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 8, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-03_03.08.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-03_03.08-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-04_03.08.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 14, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-04_04.14-BOFC-Special-Mtg-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-04_04.14-BOFC-Special-Mtg-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_04.14.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 10, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-05_05.10.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-06_05.10.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-08_05.10.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 14, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-06_06.14.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-06_06.14.22-BOFC-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-09_06.14.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "July 12, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-07_07.12-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-07_07.12-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2022-09_07.12.22-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 9, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-08_08.09.22-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-08_08.09.22-BOFC-Packet-Updated.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2023-01_08.09.22-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "September 7, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-09_September-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-10_Approved-September-PC-Minutes-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 5, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-09_September-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-11_Approved-October-PC-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 2, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-11_November-2-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-01_Approved-November-2-PC-Minutes-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 7, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-12_December-7-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-01_Approved-December-7-PC-Minutes-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 4, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-01_Jan-4-PC-Mtg-2022.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-02_Approved-Jan-4-PC-Mtg-2022-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 1, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-01_Feb-1-PC-Mtg-Agenda-2022.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-04_Approved-Feb-1-PC-Meeting-Minutes-2022.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 1, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-03_Mar-2-PC-Mtg-2022.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2022-04_Approved-March-2-PC-Mtg-2022-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 5, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-04_April-5-PC-Mtg-Agenda-2022.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 3, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-05_May-3-PC-Mtg-2022-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 25, 2022",
            "agendaUrls": [
              {
                "url": "/docs/archive/2022-05_May-25-PC-Mtg-Agenda-2022-.pdf",
                "label": "View"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "year": "2020/2021",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "August 25, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-08_00.-08.25.20-AGENDA.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-08_08.25.20-Packet.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "September 15, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-09_REVISED-09.15.20-BOCC-AGENDA-1.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-09_Packet-Sept-15.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_09.15.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "September 23, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-09_09.23.20-Special-Meeting-1.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-09_09.23.20-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_09.23.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "October 7, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-10_10.07.2020-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-10_BOCC-Special-Packet-10.07.2020.pdf",
                "label": "Updated Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_10.07.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "October 20, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-10_10.20.20-Agenda-Regular-BOCC.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-10_10.20-Updated-Packet.pdf",
                "label": "Updated Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_10.20.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "November 17, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-11_11.17.20-Agenda-Regular-BOCC.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-11_11.17-BOCC-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_11.17.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "December 15, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-12_12.15-BOCC-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-12_12.15-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-04_12.15.20-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "January 19, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-01_01.19.21-Regular-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-01_01.19.21-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-04_01.19.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "January 27th, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-01_01.27.21-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-01_01.27-Packet-1.pdf",
                "label": "Updated Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-04_01.27.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "February 16, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-02_02.16.21-BOCC-Regular-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-02_02.16-Full-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-04_02.16.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "March 23, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-03_03.23.21-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_04.13-Packet-Updated.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_03.23.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "April 13, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-04_04.13-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_04.13-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_04.13.21-Signed-Minutes-1.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "April 20, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-04_04.20-BOCC-Regular-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_04.20-BOCC-Packet-1.pdf",
                "label": "Updated Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_04.20.21-Signed-Minutes-Regular.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "April 20, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-04_04.20-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_04.20-Special-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_04.20.21-Signed-Minutes-Special.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "May 12, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_05.12.21-Special-Agenda-1.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-05_05.12.21-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_03.12.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "May 18, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_05.18-BOCC-Regular-Agenda-.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-05_05.18-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_05.18.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "June 8, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-06_06.08-BOCC-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-06_06.08-BOCC-Special-Agenda.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_06.08.21-Signed-Minutes-1.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "June 15, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-06_06.15-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-06_06.15-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_06.15.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "July 20, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-07_07.20-BOCC-Agenda-2.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-09_07.20.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "August 11, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-08_08.11-BOCC-Agenda.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-08_08.11-Packet.pdf",
                "label": "Download"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-09_08.11.21-Signed-Minutes.pdf",
                "label": "Download"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "August 11, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-08_8.11.20-Agenda-Regular-FC.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-08_8.11.20-Packet-updated-08.11.20.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2020-09_1.6.-8.11.20-Minutes-FC-for-approval-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 8, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-09_08.-9.20-Agenda-Regular.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-10_09.08.20-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2020-10_Signed-Approved-Minutes-09.8.2020.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 13, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-10_10.13-Agenda-Regular-BOFC.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-10_10.13-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2020-11_Signed-Approved-Minutes-10.13.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 10, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-11_11.10-Agenda-Regular-BOFC.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-11_11.10-Updated-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_11.10.20-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 8, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-12_12.08-Finance-Committee.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2020-12_12.08-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_12.08.20-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 15, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-12_12.15-Special-Meeting-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-01_12.15-BOFC-Special-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-01_12.15.20-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 12, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-01_01.12-BOFC-Regular-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-01_01.12-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-02_01.12.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 9, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-02_02.09-Finance-Committee.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-02_02.08-Updated-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-03_02.09.2021-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 9, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-03_03.09.21-Agenda-BOFC.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-03_03.09.21-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_doc00958820210720133503.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "April 13, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-04_04.13.21-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_04.13.21-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_04.13.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 11, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_05.11.21-Agenda-BOFC.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-05_05.11-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-06_05.11.21-Minutes-BOFC-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 8, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-06_06.08-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-07_06.08.21-BOFC-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-07_06.08.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "July 13, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-07_07.13-BOFC-Agenda.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-07_07.13-Packet-Updated2.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-09_07.13.21-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 10, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-08_08.10-BOFC-Agenda-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-08_08.10-Packet.pdf",
                "label": "View"
              }
            ],
            "packetUrls": [
              {
                "url": "/docs/archive/2021-09_08.10.21-BOFC-Signed-Minutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "August 4, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-07_08.04.20-PC-Agenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "September 1, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-09_September-PC-Agenda-20.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 6, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-10_October-PC-Agenda-20.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 4, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-11_November-PC-Agenda-20.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 8, 2020",
            "agendaUrls": [
              {
                "url": "/docs/archive/2020-12_December-PC-Agenda-20.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 12, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-01_January-PC-Agenda-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 2, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-02_February-PC-Agenda-21-1.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-02_Unofficial-February-PC-Minutes-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 2, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-03_March-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-03_March-PC-Minutes-21.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "March 25, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-03_Special-March-PC-Agenda-21.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_Draft-Special-March-PC-Minutes-21.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "April 6, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-04_April-PC-Agenda-21.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-04_Draft-of-April-PC-Minutes-21.pdf",
                "label": "Download"
              }
            ]
          },
          {
            "date": "May 4, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_May-PC-Agenda-21.pdf",
                "label": "View"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-05_Unofficial-May-PC-Minutes-21-.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 10, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_Special-May-PC-Agenda-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 17, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-05_Second-Special-May-PC-Agenda-21.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 1, 2021",
            "agendaUrls": [
              {
                "url": "/docs/archive/2021-06_May-PC-Agenda-21-1.pdf",
                "label": "Download"
              }
            ],
            "minutesUrls": [
              {
                "url": "/docs/archive/2021-09_Approved-June-PC-Minutes-21.pdf",
                "label": "Download"
              }
            ]
          }
        ]
      }
    ]
  },
  {
    "year": "2016/2017",
    "committees": [
      {
        "name": "Blue Oak Charter Council",
        "abbrev": "BOCC",
        "meetings": [
          {
            "date": "June 3, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_6.3.16BOCCAgenda-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 7, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_6.7.16BOCCSpecialMeetingAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 14. 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_6.14.16BOCCMeetingApprovedMinutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 16, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_6.16.16BOCCSpecialMeetingApprovedMinutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "August 16, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_8.16.16BOCCAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 11, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_10.11.16BOCCAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 20, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_10.20.16BOCCSpecialMeetingAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 8, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_11.08.16BOCCAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 17, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_11.17.16BOCCSpecialMeetingAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 24, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_01.23.2017.BOCCAgenda-2.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "March 21, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_March21Agenda3.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "May 23, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_May23BOCCAgenda-1.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Finance Committee",
        "abbrev": "BOFC",
        "meetings": [
          {
            "date": "August 16, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_8.16.16BOCCAgenda-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 10, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_BOFinComApprovedminutes10.10.16.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 17, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_BOFCSpecialMeetingapprovedminutes10.17.16.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 27, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_10.27.16BOFinComApprovedMinutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 5, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_12.5.2016BOFINCOMSpecialMeetingAgenda.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "June 1, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_6.01.17BOFinCom.pdf",
                "label": "View"
              }
            ]
          }
        ]
      },
      {
        "name": "Blue Oak Parent Council",
        "abbrev": "BOPC",
        "meetings": [
          {
            "date": "September 27, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_9.27.16-BOPC-Approved-Minutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "October 25, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_10.25.16-BOPC-Approved-Minutes-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "November 15, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_BOPC-Agenda_-NOV.-2016_-Regular-Meeting-1.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "December 19, 2016",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_12.19.16BOPCregularmeetingunapprovedminutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "January 24, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_1.24.17BOPCApprovedMinutes.pdf",
                "label": "View"
              }
            ]
          },
          {
            "date": "February 28, 2017",
            "agendaUrls": [
              {
                "url": "/docs/archive/2016-17_2.28.17BOPCApprovedMinutes.pdf",
                "label": "View"
              }
            ]
          }
        ]
      }
    ]
  }
];
