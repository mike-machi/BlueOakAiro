import type { StaffMember } from "../../data/staff";
import type { Announcement } from "../../data/announcements";

export type PublicationStatus = "draft" | "published" | "archived";
export interface Editorial {
  id: string;
  status: PublicationStatus;
  updated_at: string | null;
}
export interface StaffRecord extends Omit<StaffMember, "id">, Editorial {
  category_id: string;
  sort_order: number;
}
export interface StaffGroup {
  id: string;
  name: string;
  description?: string;
  sort_order: number;
}
export interface NewsRecord extends Announcement {
  status: PublicationStatus;
  updated_at: string | null;
}
export type DocumentType = "agenda" | "minutes" | "packet";
export interface CommitteeRecord {
  id: string;
  name: string;
  abbreviation: string;
  schedule: string;
}
export interface DocumentRecord extends Editorial {
  type: DocumentType;
  title: string;
  part: number | null;
  sort_order: number;
  url: string;
  original_filename: string | null;
  size_bytes: number | null;
  upload_state: "existing_link" | "not_uploaded";
  version: number;
  verification_state?: "unverified" | "reviewed_existing_link";
}
export interface MeetingRecord extends Editorial {
  committee_id: string;
  date: string;
  note: string;
  documents: DocumentRecord[];
}
export interface PreviewSnapshot {
  schema_version: 1;
  exported_at: string;
  mode: "disconnected-preview" | "database-draft";
  revision?: number;
  categories: StaffGroup[];
  staff: StaffRecord[];
  announcements: NewsRecord[];
  committees: CommitteeRecord[];
  meetings: MeetingRecord[];
}
export interface ContentRepository<T extends { id: string }> {
  list(): Promise<T[]>;
  get(id: string): Promise<T | null>;
  saveDraft(record: T): Promise<T>;
  archive(id: string): Promise<T>;
  publish(id: string): Promise<T>;
}
export interface FutureUploadIntent {
  meeting_id: string;
  document_type: DocumentType;
  filename: string;
  size_bytes: number;
  content_type: "application/pdf";
}
export interface FutureUploadReceipt {
  intent_id: string;
  expires_at: string;
  status: "awaiting_transfer";
}
export interface FutureUploadService {
  requestUpload(intent: FutureUploadIntent): Promise<FutureUploadReceipt>;
}
export const PREVIEW_FILE_LIMIT = 50 * 1024 * 1024;
export const COMMITTEE_IDS = ["bocc", "bofc", "bopc", "bofac"] as const;
