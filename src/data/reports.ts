export interface ReportDocument {
  title: string;
  url: string;
  year?: string;
}

export interface PolicyDocument {
  number: string;
  title: string;
  url: string;
}

export const keyReports: ReportDocument[] = [
  { title: "Charter Renewal Petition (July 2018 – June 2023)", url: "/docs/reports/general/Charter-Renewal-Petition-2018-2023.pdf" },
  { title: "Expanded Learning Opportunities Grant (ELOG)", url: "/docs/reports/general/ELOG-Plan.pdf" },
  { title: "ESSER III Expenditure Plan", url: "/docs/reports/general/ESSER-III-Expenditure-Plan.pdf" },
];

export const sarcReports: ReportDocument[] = [
  { title: "2024-2025 SARC", year: "2024-25", url: "/docs/reports/sarc/SARC-2024-25.pdf" },
  { title: "2023-2024 SARC", year: "2023-24", url: "/docs/reports/sarc/SARC-2023-24.pdf" },
  { title: "2022-2023 SARC", year: "2022-23", url: "/docs/reports/sarc/SARC-2022-23.pdf" },
  { title: "2021-2022 SARC", year: "2021-22", url: "/docs/reports/sarc/SARC-2021-22.pdf" },
  { title: "2020-2021 SARC", year: "2020-21", url: "/docs/reports/sarc/SARC-2020-21.pdf" },
  { title: "2019-2020 SARC", year: "2019-20", url: "/docs/reports/sarc/SARC-2019-20.pdf" },
  { title: "2018-2019 SARC", year: "2018-19", url: "/docs/reports/sarc/SARC-2018-19.pdf" },
  { title: "2017-2018 SARC", year: "2017-18", url: "/docs/reports/sarc/SARC-2017-18.pdf" },
  { title: "2016-2017 SARC", year: "2016-17", url: "/docs/reports/sarc/SARC-2016-17.pdf" },
  { title: "2014-2015 SARC", year: "2014-15", url: "/docs/reports/sarc/SARC-2014-15.pdf" },
  { title: "2013-2014 SARC", year: "2013-14", url: "/docs/reports/sarc/SARC-2013-14.pdf" },
  { title: "2012-2013 SARC", year: "2012-13", url: "/docs/reports/sarc/SARC-2012-13.pdf" },
  { title: "2011-2012 SARC", year: "2011-12", url: "/docs/reports/sarc/SARC-2011-12.pdf" },
];

export const lcapDocuments: ReportDocument[] = [
  { title: "LCAP 2026", year: "2026", url: "/docs/reports/lcap/LCAP-2026.pdf" },
  { title: "LCAP 2025", year: "2025", url: "/docs/reports/lcap/LCAP-2025.pdf" },
  { title: "LCAP 2024", year: "2024", url: "/docs/reports/lcap/LCAP-2024.pdf" },
  { title: "LCAP 2023", year: "2023", url: "/docs/reports/lcap/LCAP-2023.pdf" },
  { title: "LCAP 2022", year: "2022", url: "/docs/reports/lcap/LCAP-2022.pdf" },
  { title: "LCAP 2021", year: "2021", url: "/docs/reports/lcap/LCAP-2021.pdf" },
  { title: "LCAP 2019", year: "2019", url: "/docs/reports/lcap/LCAP-2019.pdf" },
];

export const boardPolicies: { series: string; label: string; policies: PolicyDocument[] }[] = [
  {
    series: "0000",
    label: "Philosophy, Goals, Objectives",
    policies: [
      { number: "0100", title: "Vision and Philosophy", url: "/docs/reports/2022-10_Board-Policy_-0100-Vision-and-Philosophy-2.pdf" },
    ],
  },
  {
    series: "1000",
    label: "Community Relations",
    policies: [
      { number: "1312.1", title: "Whistleblower", url: "/docs/reports/2022-10_Board-Policy_-1312.1-Whistleblower-2.pdf" },
      { number: "1312.3", title: "Uniform Complaint Policy and Procedures", url: "/docs/reports/2022-10_Board-Policy_-1312.3-Uniform-Complaint-Policy-and-Procedures-2.pdf" },
      { number: "1312.4", title: "General Complaint", url: "/docs/reports/2022-10_Board-Policy_-1312.4-General-Complaint-2.pdf" },
    ],
  },
  {
    series: "3000",
    label: "Business and Non-Instructional Operations",
    policies: [
      { number: "3350", title: "Travel Expense Policy", url: "/docs/reports/2023-03_Board-Policy_-3350-Travel-Expense-Policy-3.pdf" },
      { number: "3515.7", title: "Firearms on School Grounds", url: "/docs/reports/2022-10_Board-Policy-3515.7-Firearms-On-Student-Grounds-2.pdf" },
    ],
  },
  {
    series: "4000",
    label: "Personnel",
    policies: [
      { number: "4020", title: "Substance Abuse", url: "/docs/reports/2022-10_Board-Policy_-4020-Substance-Abuse-1.pdf" },
      { number: "4030", title: "Nondiscrimination in Employment", url: "/docs/reports/2022-10_Board-Policy_-4030-Nondiscrimination-in-Employment-1.pdf" },
      { number: "4112.4", title: "Health Examinations", url: "/docs/reports/2022-10_Board-Policy_-4112.4-Health-Examinations-1.pdf" },
      { number: "4112.5", title: "Criminal Record Check", url: "/docs/reports/2022-10_Board-Policy_-4112.5-Criminal-Record-Check-1.pdf" },
      { number: "4112.8", title: "Anti-Nepotism", url: "/docs/reports/2022-10_Board-Policy_-4112.8-Anti-Nepotism-1.pdf" },
      { number: "4113", title: "Employee Assignment", url: "/docs/reports/2022-10_Board-Policy_-4113-Employee-Assignment-5.pdf" },
      { number: "4115", title: "Evaluations", url: "/docs/reports/2022-10_Board-Policy_-4115-Evaluations-1.pdf" },
      { number: "4117.2", title: "Resignation", url: "/docs/reports/2022-10_Board-Policy_-4117.2-Resignation-1.pdf" },
      { number: "4119.11", title: "Harassment", url: "/docs/reports/2022-10_Board-Policy_-4119.11-Harassment-1.pdf" },
      { number: "4119.22", title: "Dress Code", url: "/docs/reports/2022-10_Board-Policy_-4119.22-Dress-Code-1.pdf" },
      { number: "4119.23", title: "Confidentiality", url: "/docs/reports/2022-10_Board-Policy_-4119.23-Confidentiality-1.pdf" },
      { number: "4144", title: "Complaints", url: "/docs/reports/2022-10_Board-Policy_-4144-Complaints-2.pdf" },
      { number: "4151", title: "Overtime", url: "/docs/reports/2022-10_Board-Policy_-4151-Overtime-1.pdf" },
      { number: "4154", title: "Health and Welfare Benefits", url: "/docs/reports/2022-10_Board-Policy_-4154-Health-and-Welfare-Benefits-1.pdf" },
      { number: "4157", title: "Employee Safety", url: "/docs/reports/2022-10_Board-Policy_-4157-Employee-Safety-1.pdf" },
      { number: "4161", title: "Leaves", url: "/docs/reports/2022-10_Board-Policy_-4161-Leaves-4.pdf" },
      { number: "4362", title: "Holidays", url: "/docs/reports/2022-10_Board-Policy_-4362-Holidays-4.pdf" },
      { number: "4780", title: "Final Pay", url: "/docs/reports/2022-10_Board-Policy_-4780-Final-Pay-2.pdf" },
    ],
  },
  {
    series: "5000",
    label: "Students",
    policies: [
      { number: "5113.1", title: "Chronic Absence and Truancy", url: "/docs/reports/2022-10_Board-Policy_-5113.1-Chronic-Absence-and-Truancy-4.pdf" },
      { number: "5121", title: "Annual Narrative and Grading", url: "/docs/reports/2022-10_Board-Policy_-5121-Annual-Narrative-Grading-2.pdf" },
      { number: "5131.2", title: "Title IX, Harassment, Intimidation, Discrimination, and Bullying", url: "/docs/reports/2022-10_Board-Policy_-5131.2-Title-IX-Harassment-Intimidation-Discrimination-and-Bullying-2.pdf" },
      { number: "5131.6", title: "Tobacco-Free", url: "/docs/reports/2022-10_Board-Policy_-5131.6-Tobacco-Policy-1.pdf" },
      { number: "5141", title: "Health Care Emergencies", url: "/docs/reports/2023-04_Board-Policy_-5141-Health-Care-Emergencies.pdf" },
      { number: "5141.22", title: "Communicable and Infectious Diseases", url: "/docs/reports/2023-04_Board-Policy_-5141.22-Communicable-and-Infectious-Diseases.pdf" },
      { number: "5141.4", title: "Child Abuse Prevention and Reporting", url: "/docs/reports/2022-10_Board-Policy_-5141.4-Child-Abuse-Prevention-and-Reporting-4.pdf" },
      { number: "5141.52", title: "Youth Suicide Prevention", url: "/docs/reports/2022-10_Board-Policy_-5141.52-Youth-Suicide-Prevention-1.pdf" },
      { number: "5145.7", title: "Sexual Harassment", url: "/docs/reports/2022-10_Board-Policy_-5145.7-Sexual-Harrassment-1.pdf" },
    ],
  },
  {
    series: "6000",
    label: "Instruction",
    policies: [
      { number: "6154", title: "Homework", url: "/docs/reports/2022-10_Board-Policy_-6154-Homework.pdf" },
      { number: "6158", title: "Independent Study", url: "/docs/reports/2022-10_Board-Policy_-6158-Independent-Study.pdf" },
      { number: "6162.7", title: "Use of Technology in Instruction", url: "/docs/reports/2022-10_Board-Policy_-6162.7-Use-of-Technology-In-Instruction-Board-Policy-1.pdf" },
      { number: "6173", title: "Education for Homeless Children and Youth", url: "/docs/reports/2022-10_Board-Policy_-6173-Education-for-Homeless-Children-and-Youth-Board-Policy.docx-1.pdf" },
    ],
  },
  {
    series: "8000",
    label: "Board Bylaws",
    policies: [
      { number: "8005", title: "Board Governance Standards", url: "/docs/reports/2022-10_Board-Policy_-8005-Board-Governance-Standards.docx-2.pdf" },
      { number: "8270", title: "Conflict of Interest Code", url: "/docs/reports/2022-10_Board-Policy_-8270-Conflict-of-Interest-Code.docx-2.pdf" },
    ],
  },
];

export const salarySchedules: ReportDocument[] = [
  { title: "Certificated Salary Schedule 2026-27", url: "/docs/reports/2026-04_CERTIFICATED-PAY-SCALE-2026.pdf" },
  { title: "Classified Salary Schedule 2026-27", url: "/docs/reports/2026-06_Classified-Hourly-Rate-Schedule-6-2026-Updated.pdf" },
  { title: "Administrative Salary Schedule 2026-27", url: "/docs/reports/2026-04_ADMINISTRATIVE-MGMT-PAY-SCALE-2026-1.pdf" },
];

export const otherDocuments: ReportDocument[] = [
  { title: "Community Schools Implementation Plan", url: "/docs/reports/2025-02_Attachment-III-Caren-Lehe.pdf" },
  { title: "Resolution Regarding Sufficiency of Instructional Materials (Williams)", url: "/docs/reports/2022-10_Williams-Resolution-2.pdf" },
  { title: "Fiscal Policies and Procedures (#3010-3040)", url: "/docs/reports/2024-02_Fiscal-Policies-and-Procedures.docx.pdf" },
  { title: "Comprehensive School Safety Plan 2021-2022", url: "/docs/reports/2022-06_21_22-Comprehensive-School-Safety-Plan-3.pdf" },
  { title: "Executive Director Report — November 2024", url: "/docs/reports/2024-11_Directors-Charter-Council-report-November-2024.pdf" },
  { title: "Executive Director Report — September 2024", url: "/docs/reports/2024-11_Directors-Charter-Council-report-September-2024.pdf" },
  { title: "Executive Director Report — August 2024", url: "/docs/reports/2024-11_Executive-Directors-Charter-Council-report-August-2024.pdf" },
];
