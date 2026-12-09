import type { PreviewSnapshot } from "../admin/data/contracts";
export type ContentData = Pick<PreviewSnapshot, "categories" | "staff" | "announcements" | "committees" | "meetings">;
export type DatabaseSnapshot = ContentData & { revision: number };
type PublicRecord<T> = Omit<T, "status" | "updated_at" | "revision">;
export interface PublicContentData {
  categories: ContentData["categories"];
  committees: ContentData["committees"];
  staff: PublicRecord<ContentData["staff"][number]>[];
  announcements: PublicRecord<ContentData["announcements"][number]>[];
  meetings: (Omit<PublicRecord<ContentData["meetings"][number]>, "documents"> & {
    documents: Pick<
      ContentData["meetings"][number]["documents"][number],
      "id" | "type" | "title" | "part" | "sort_order" | "url"
    >[];
  })[];
}
export interface ContentStatus { source: "bundled" | "mysql"; authentication_configured: boolean; uploads_enabled: false }
export class ContentApiError extends Error {
  constructor(public code: string, message: string, public status: number) { super(message); }
}
export async function contentRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), method === "GET" ? 10000 : 30000);
  try {
    const response = await fetch(path, { method, credentials: path.startsWith("/api/admin/") ? "same-origin" : "omit", cache: "no-store", signal: controller.signal,
      headers: body === undefined ? { Accept: "application/json" } : { Accept: "application/json", "Content-Type": "application/json" },
      ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
    if (!response.headers.get("content-type")?.includes("application/json")) throw new ContentApiError("API_UNAVAILABLE", "The content API is unavailable. Check the hosting connection and try again.", response.status);
    const result = await response.json();
    if (!response.ok) throw new ContentApiError(result.error?.code || "REQUEST_FAILED", result.error?.message || "The content request failed.", response.status);
    return result as T;
  } catch (error) {
    if (error instanceof ContentApiError) throw error;
    throw new ContentApiError("CONNECTION_UNAVAILABLE", controller.signal.aborted ? "The request timed out. Back up local work and reload database drafts before retrying a write." : "Unable to reach the content service. Please try again.", 0);
  } finally { clearTimeout(timer); }
}
export async function readContentStatus() {
  const status = await contentRequest<ContentStatus>("/api/content-status");
  if (!["bundled", "mysql"].includes(status.source) || typeof status.authentication_configured !== "boolean") throw new Error("Invalid content service status.");
  return status;
}
export function assertContentData<T extends ContentData | PublicContentData>(value: T): T {
  if (!value || !["categories", "staff", "announcements", "committees", "meetings"].every(key => Array.isArray(value[key as keyof ContentData]))) throw new Error("The content service returned an invalid snapshot.");
  return value;
}
