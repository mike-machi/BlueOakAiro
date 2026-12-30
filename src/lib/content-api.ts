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
export interface ContentStatus { source: "bundled" | "mysql"; authentication_configured: boolean; uploads_enabled: false; database_configured?: boolean; council_membership_enabled?: boolean; photo_uploads_enabled?: boolean; public_councils_enabled?: boolean ; staff_content_enabled?: boolean; announcements_content_enabled?: boolean; meetings_content_enabled?: boolean; public_staff_enabled?: boolean; public_announcements_enabled?: boolean; public_meetings_enabled?: boolean }

export interface SessionStatus {
  authenticated: boolean;
  email?: string;
  serviceUnavailable?: boolean;
  user?: {id:string;name:string;email:string;role:'owner'|'admin'};
}

export class ContentApiError extends Error {
  constructor(public code: string, message: string, public status: number) { super(message); }
}
export async function contentRequest<T>(path: string, method = "GET", body?: unknown): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), method === "GET" ? 10000 : 30000);
  try {
    const response = await fetch(path, { method, credentials: "same-origin", cache: "no-store", signal: controller.signal,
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

// ---------------------------------------------------------------------------
// Auth client helpers
// All auth requests include X-Requested-With to satisfy the server CSRF check.
// credentials: "same-origin" ensures the session cookie is sent automatically.
// ---------------------------------------------------------------------------

const AUTH_HEADERS = {
  "Accept": "application/json",
  "X-Requested-With": "XMLHttpRequest",
};

const AUTH_WRITE_HEADERS = {
  ...AUTH_HEADERS,
  "Content-Type": "application/json",
};

/**
 * getSession()
 * Returns the current session status without extending the idle timeout.
 * Never throws; returns { authenticated: false } on any error.
 */
export async function getSession(): Promise<SessionStatus> {
  try {
    const response = await fetch("/api/auth/me", {
      method: "GET",
      credentials: "same-origin",
      cache: "no-store",
      headers: AUTH_HEADERS,
    });
    if (!response.ok) return { authenticated: false, serviceUnavailable: response.status >= 500 };
    const data = await response.json() as SessionStatus;
    return typeof data.authenticated === "boolean" ? data : { authenticated: false };
  } catch {
    return { authenticated: false, serviceUnavailable: true };
  }
}

/**
 * login(email, password)
 * Returns { ok: true } on success.
 * Throws ContentApiError on failure (code: INVALID_CREDENTIALS, RATE_LIMITED, etc.).
 */
export async function login(email: string, password: string): Promise<{ ok: true }> {
  const response = await fetch("/api/auth/login", {
    method: "POST",
    credentials: "same-origin",
    cache: "no-store",
    headers: AUTH_WRITE_HEADERS,
    body: JSON.stringify({ email, password }),
  });
  const result = await response.json();
  if (!response.ok) {
    throw new ContentApiError(
      result.error?.code || "LOGIN_FAILED",
      result.error?.message || "Login failed.",
      response.status,
    );
  }
  return { ok: true };
}

/**
 * logout()
 * Invalidates the session server-side and clears the cookie.
 * Never throws; swallows network errors.
 */
export async function logout(): Promise<void> {
  try {
    await fetch("/api/auth/logout", {
      method: "POST",
      credentials: "same-origin",
      cache: "no-store",
      headers: AUTH_WRITE_HEADERS,
      body: JSON.stringify({}),
    });
  } catch { /* swallow */ }
}
