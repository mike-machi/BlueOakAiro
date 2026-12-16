import { staffData } from "../../data/staff";
import { archivedStaffData } from "../../data/archived-staff";
import { announcements as bundledNews } from "../../data/announcements";
import {
  committees,
  previousYearCommittees,
  type Committee,
} from "../../data/meeting-documents";
import { archivedYears } from "../../data/archived-meetings";
import type {
  StaffGroup,
  StaffRecord,
  NewsRecord,
  MeetingRecord,
  CommitteeRecord,
  ContentRepository,
  Editorial,
  FutureUploadService,
} from "./contracts";
import { validDate } from "./validation";
import { parseLegacyMeetingDate } from "./legacy-dates";

export const LEGACY_KEYS = [
  "admin_staff_data",
  "admin_announcements_data",
  "admin_meetings_data",
] as const;
export interface PreviewData {
  categories: StaffGroup[];
  staff: StaffRecord[];
  announcements: NewsRecord[];
  committees: CommitteeRecord[];
  meetings: MeetingRecord[];
}
export interface Recovery {
  key: string;
  raw: string;
  message: string;
}
export interface SeedResult {
  data: PreviewData;
  recovery: Recovery[];
  warnings: string[];
}
interface StorageReader {
  getItem(key: string): string | null;
}
function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null;
}
function staffShape(v: unknown): v is typeof staffData {
  return (
    Array.isArray(v) &&
    v.every(
      (c) =>
        isObject(c) &&
        typeof c.id === "string" &&
        typeof c.name === "string" &&
        (c.description === undefined || typeof c.description === "string") &&
        Array.isArray(c.members) &&
        c.members.every(
          (m) =>
            isObject(m) &&
            typeof m.name === "string" &&
            typeof m.title === "string" &&
            (m.id === undefined ||
              (typeof m.id === "string" && /^[A-Za-z0-9][A-Za-z0-9_-]{0,159}$/.test(m.id))) &&
            ["email", "bio", "image", "imageAlt", "credentials", "phoneExt"].every(
              (key) => m[key] === undefined || typeof m[key] === "string",
            ) &&
            (m.joinedYear === undefined ||
              (typeof m.joinedYear === "number" &&
                Number.isInteger(m.joinedYear))),
        ),
    )
  );
}
function newsShape(v: unknown): v is typeof bundledNews {
  return (
    Array.isArray(v) &&
    v.every(
      (n) =>
        isObject(n) &&
        typeof n.id === "string" &&
        typeof n.title === "string" &&
        typeof n.description === "string" &&
        typeof n.date === "string" &&
        validDate(n.date) &&
        ["news", "event", "announcement", "achievement"].includes(
          String(n.category),
        ) &&
        (n.link === undefined || typeof n.link === "string") &&
        (n.pinned === undefined || typeof n.pinned === "boolean"),
    )
  );
}
function meetingShape(v: unknown): v is Committee[] {
  return (
    Array.isArray(v) &&
    v.every(
      (c) =>
        isObject(c) &&
        typeof c.abbrev === "string" &&
        typeof c.name === "string" &&
        Array.isArray(c.meetings) &&
        c.meetings.every(
          (m) =>
            isObject(m) &&
            typeof m.date === "string" &&
            ["agendaUrl", "minutesUrl", "packetUrl", "note"].every(
              (key) => m[key] === undefined || typeof m[key] === "string",
            ),
        ),
    )
  );
}
export function createPreviewSeed(storage?: StorageReader): SeedResult {
  const recovery: Recovery[] = [];
  const warnings: string[] = [];
  function read<T>(
    key: string,
    fallback: T,
    validate: (v: unknown) => v is T,
  ): { value: T; recovered: boolean } {
    try {
      const raw = storage?.getItem(key);
      if (raw !== null && raw !== undefined) {
        const entry = {
          key,
          raw,
          message:
            "Original browser draft preserved. Download a backup before migration.",
        };
        recovery.push(entry);
        try {
          const value: unknown = JSON.parse(raw);
          if (validate(value)) return { value, recovered: true };
        } catch {
          /* Report below; never overwrite the stored value. */
        }
        entry.message =
          "This legacy draft could not be safely imported. Its original contents are preserved for recovery.";
        warnings.push(
          `${key}: unable to import safely; using bundled content. Download the preserved original.`,
        );
      }
    } catch {
      warnings.push(
        `${key}: browser storage is unavailable; using bundled content.`,
      );
    }
    return { value: fallback, recovered: false };
  }
  const groups = read("admin_staff_data", staffData, staffShape);
  const news = read("admin_announcements_data", bundledNews, newsShape);
  const legacyMeetings = read(
    "admin_meetings_data",
    previousYearCommittees,
    meetingShape,
  );
  const categories: StaffGroup[] = groups.value.map((c, i) => ({
    id: c.id,
    name: c.name,
    description: c.description,
    sort_order: i,
  }));
  const staff: StaffRecord[] = [
    ...groups.value.flatMap((c) =>
      c.members.map((m, i) => ({
        ...m,
        id: m.id ?? `staff-${c.id}-${i}`,
        category_id: c.id,
        sort_order: i,
        status: groups.recovered ? "draft" as const : "published" as const,
        updated_at: null,
      })),
    ),
    // Preserve archived identities in bundled exports. Recovered browser drafts
    // remain isolated and are not silently merged with a different roster.
    ...(groups.recovered ? [] : archivedStaffData.map((m) => ({ ...m }))),
  ];
  const announcements: NewsRecord[] = news.value.map((n) => ({
    ...n,
    status: news.recovered ? "draft" : "published",
    updated_at: null,
  }));
  const committeeMap = new Map<string, CommitteeRecord>();
  [...committees, ...legacyMeetings.value].forEach((c) =>
    committeeMap.set(c.abbrev.toLowerCase(), {
      id: c.abbrev.toLowerCase(),
      abbreviation: c.abbrev,
      name: c.name,
      schedule: c.schedule || "",
    }),
  );
  const meetings: MeetingRecord[] = [];
  for (const c of legacyMeetings.value) {
    c.meetings.forEach((m, index) => {
      if (m.isPlaceholder) return;
      const parsed = new Date(m.date);
      const iso = /^\d{4}-\d{2}-\d{2}$/.test(m.date)
        ? m.date
        : Number.isNaN(parsed.valueOf())
          ? ""
          : `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
      if (!validDate(iso)) {
        warnings.push(
          `${c.abbrev}: skipped an unrecognized date; original draft remains available.`,
        );
        return;
      }
      const id = `meeting-${c.abbrev.toLowerCase()}-${iso}-${index}`;
      const status = legacyMeetings.recovered
        ? ("draft" as const)
        : ("published" as const);
      const docs = (["agenda", "minutes", "packet"] as const).flatMap(
        (type, order) => {
          const url = m[`${type}Url`];
          return url
            ? [
                {
                  id: `${id}-${type}`,
                  type,
                  title: type[0].toUpperCase() + type.slice(1),
                  part: null,
                  sort_order: order,
                  url,
                  original_filename: null,
                  size_bytes: null,
                  upload_state: "existing_link" as const,
                  version: 1,
                  status,
                  updated_at: null,
                },
              ]
            : [];
        },
      );
      meetings.push({
        id,
        committee_id: c.abbrev.toLowerCase(),
        date: iso,
        note: m.note || "",
        documents: docs,
        status,
        updated_at: null,
      });
    });
  }
  // Historical content is a published snapshot, not newly recovered local work.
  // The previous year is already imported above (or replaced by its preserved browser draft).
  for (const archive of archivedYears.filter((y) => y.year !== "2025/2026")) {
    for (const c of archive.committees) {
      const committeeId = c.abbrev.toLowerCase();
      if (!committeeMap.has(committeeId)) continue;
      c.meetings.forEach((meeting, index) => {
        const parsed = parseLegacyMeetingDate(meeting.date);
        if (!parsed) {
          warnings.push(`${c.abbrev}: unrecognized historical meeting date; review the original archive before migration.`);
          return;
        }
        const { date } = parsed;
        const id = `archive-${committeeId}-${date}-${index}`;
        const documents = (["agenda", "minutes", "packet"] as const)
          .flatMap((type) =>
            (meeting[`${type}Urls`] || []).map((link, i, links) => ({
              id: `${id}-${type}-${i}`,
              type,
              title: type[0].toUpperCase() + type.slice(1),
              part: type === "packet" && links.length > 1 ? i + 1 : null,
              sort_order: 0,
              url: link.url,
              original_filename: null,
              size_bytes: null,
              upload_state: "existing_link" as const,
              version: 1,
              status: "published" as const,
              updated_at: null,
            })),
          )
          .map((doc, i) => ({ ...doc, sort_order: i }));
        meetings.push({
          id,
          committee_id: committeeId,
          date,
          note: [meeting.note, parsed.qualifier].filter(Boolean).join(" · "),
          documents,
          status: "published",
          updated_at: null,
        });
      });
    }
  }
  // Include confirmed current-year entries, but never monthly placeholder slots.
  for (const c of committees)
    for (const meeting of c.meetings) {
      if (meeting.isPlaceholder) continue;
      const parsed = new Date(meeting.date);
      if (Number.isNaN(parsed.valueOf())) continue;
      const date = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, "0")}-${String(parsed.getDate()).padStart(2, "0")}`;
      if (
        !validDate(date) ||
        meetings.some(
          (m) =>
            m.committee_id === c.abbrev.toLowerCase() &&
            m.date === date &&
            m.note === (meeting.note || ""),
        )
      )
        continue;
      const id = `current-${c.abbrev.toLowerCase()}-${date}`;
      const documents = (["agenda", "minutes", "packet"] as const).flatMap(
        (type, i) =>
          meeting[`${type}Url`]
            ? [
                {
                  id: `${id}-${type}`,
                  type,
                  title: type[0].toUpperCase() + type.slice(1),
                  part: null,
                  sort_order: i,
                  url: meeting[`${type}Url`]!,
                  original_filename: null,
                  size_bytes: null,
                  upload_state: "existing_link" as const,
                  version: 1,
                  status: "published" as const,
                  updated_at: null,
                },
              ]
            : [],
      );
      meetings.push({
        id,
        committee_id: c.abbrev.toLowerCase(),
        date,
        note: meeting.note || "",
        documents,
        status: "published",
        updated_at: null,
      });
    }
  return {
    data: {
      categories,
      staff,
      announcements,
      committees: [...committeeMap.values()],
      meetings,
    },
    recovery,
    warnings,
  };
}
export const DISCONNECTED_REASON =
  "Not connected. Publishing and uploads require separately approved infrastructure, authentication, and integration.";
export class DisconnectedError extends Error {
  constructor() {
    super(DISCONNECTED_REASON);
    this.name = "DisconnectedError";
  }
}
export function createMemoryRepository<T extends Editorial>(
  initial: T[],
): ContentRepository<T> {
  let records = structuredClone(initial);
  return {
    async list() {
      return structuredClone(records);
    },
    async get(id) {
      return structuredClone(records.find((r) => r.id === id) ?? null);
    },
    async saveDraft(record) {
      const next = {
        ...structuredClone(record),
        status: "draft" as const,
        updated_at: new Date().toISOString(),
      };
      records = records.some((r) => r.id === next.id)
        ? records.map((r) => (r.id === next.id ? next : r))
        : [...records, next];
      return structuredClone(next);
    },
    async archive(id) {
      const record = records.find((r) => r.id === id);
      if (!record) throw new Error("Record not found.");
      const next = {
        ...record,
        status: "archived" as const,
        updated_at: new Date().toISOString(),
      };
      records = records.map((r) => (r.id === id ? next : r));
      return structuredClone(next);
    },
    async publish() {
      throw new DisconnectedError();
    },
  };
}
export const disconnectedUploadService: FutureUploadService = {
  async requestUpload() {
    throw new DisconnectedError();
  },
};
