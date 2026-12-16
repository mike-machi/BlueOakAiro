import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  createPreviewSeed,
  type PreviewData,
  type Recovery,
} from "./preview-service";
import type { PreviewSnapshot } from "./contracts";
import { downloadBlob } from "../../lib/download";
import { readContentStatus, contentRequest, assertContentData, type ContentStatus, type DatabaseSnapshot } from "../../lib/content-api";
interface PreviewContextValue extends PreviewData {
  dirty: boolean;
  editorPending: boolean;
  setEditorPending: (pending: boolean) => void;
  getPreviewSnapshot: () => PreviewSnapshot;
  recovery: Recovery[];
  warnings: string[];
  update: <K extends keyof PreviewData>(key: K, value: PreviewData[K]) => void;
  exportPreview: () => void;
  databaseStatus: ContentStatus | null;
  databaseRevision: number | null;
  databaseBusy: boolean;
  databaseError: string | null;
  databaseMessage: string;
  checkDatabaseStatus: () => Promise<void>;
  loadDatabase: () => Promise<boolean>;
  saveDatabase: () => Promise<boolean>;
  publishDatabase: () => Promise<boolean>;
  reviewDatabaseLink: (id: string, url: string) => Promise<boolean>;
}
const Context = createContext<PreviewContextValue | null>(null);
export function PreviewProvider({ children }: { children: ReactNode }) {
  const [seed] = useState(() => {
    try {
      return createPreviewSeed(window.localStorage);
    } catch {
      const seed = createPreviewSeed();
      return {
        ...seed,
        warnings: [
          "Browser storage access is unavailable. Existing drafts were not modified, but could not be inspected.",
        ],
      };
    }
  });
  const [data, setData] = useState(seed.data);
  const [dirty, setDirty] = useState(false);
  const [editorPending, setEditorPending] = useState(false);
  const [databaseStatus, setDatabaseStatus] = useState<ContentStatus | null>(null);
  const [databaseRevision, setDatabaseRevision] = useState<number | null>(null);
  const [databaseBusy, setDatabaseBusy] = useState(false);
  const [databaseError, setDatabaseError] = useState<string | null>(null);
  const [databaseMessage, setDatabaseMessage] = useState("");
  const busy = useRef(false);
  const checkDatabaseStatus = async () => {
    try { setDatabaseStatus(await readContentStatus()); setDatabaseError(null); }
    catch (e) { setDatabaseError(e instanceof Error ? e.message : "Content API status is unavailable."); }
  };
  useEffect(() => { void checkDatabaseStatus(); }, []);
  const runDatabase = async (operation: "load" | "save" | "publish" | "review", document?: {id:string;url:string}) => {
    if (busy.current) return false;
    if (editorPending) { setDatabaseError("Finish or cancel the open editor before a database operation."); return false; }
    busy.current = true; setDatabaseBusy(true); setDatabaseError(null); setDatabaseMessage("");
    try {
      if (!databaseStatus?.authentication_configured) throw new Error("Administrator authentication is not configured. Private database access remains locked.");
      if (operation !== "load" && databaseRevision === null) throw new Error("Load authorized database drafts before saving or publishing. Back up this local preview first.");
      if ((operation === "publish" || operation === "review") && dirty) throw new Error("Save database drafts before reviewing links or publishing.");
      const result = operation === "load" ? await contentRequest<{data:DatabaseSnapshot}>("/api/admin/snapshot")
        : operation === "save" ? await contentRequest<{data:DatabaseSnapshot}>("/api/admin/snapshot", "PUT", {data,expected_revision:databaseRevision})
        : operation === "publish" ? await contentRequest<{data:DatabaseSnapshot}>("/api/admin/snapshot/publish", "POST", {expected_revision:databaseRevision})
        : await contentRequest<{data:DatabaseSnapshot}>(`/api/admin/documents/${encodeURIComponent(document!.id)}/review-link`, "POST", {url:document!.url,expected_revision:databaseRevision});
      assertContentData(result.data);
      if (!Number.isSafeInteger(result.data.revision) || result.data.revision < 0) throw new Error("The content service returned an invalid revision. Back up this preview before reloading.");
      const canonical = result.data;
      setData({categories:canonical.categories,staff:canonical.staff,announcements:canonical.announcements,committees:canonical.committees,meetings:canonical.meetings});
      setDatabaseRevision(canonical.revision); setDirty(false);
      setDatabaseMessage(operation === "publish" ? "Database snapshot published. Bundled mode still needs an explicit GoDaddy cutover before these changes appear on the public site." : operation === "save" ? "Drafts saved in MySQL. Public content was not changed." : operation === "review" ? "Existing-link review recorded. This does not verify an upload or change public content." : "Authorized database drafts loaded. Local browser originals remain preserved.");
      return true;
    } catch (e) { setDatabaseError(e instanceof Error ? e.message : "Database action failed. Back up local work before reloading."); return false; }
    finally { busy.current = false; setDatabaseBusy(false); }
  };
  useEffect(() => {
    if (!dirty && !editorPending) return;
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty, editorPending]);
  const update = <K extends keyof PreviewData>(
    key: K,
    value: PreviewData[K],
  ) => {
    if (busy.current) { setDatabaseError("Wait for the database action to finish before editing."); return; }
    setData((current) => ({ ...current, [key]: structuredClone(value) }));
    setDirty(true);
  };
  const exportPreview = () => {
    const snapshot: PreviewSnapshot = {
      schema_version: 1,
      exported_at: new Date().toISOString(),
      mode: databaseRevision === null ? "disconnected-preview" : "database-draft",
      ...(databaseRevision === null ? {} : { revision: databaseRevision }),
      ...data,
    };
    downloadBlob(
      new Blob([JSON.stringify(snapshot, null, 2)], {
        type: "application/json",
      }),
      "blue-oak-preview-backup.json",
    );
  };
  return (
    <Context.Provider
      value={{
        ...data,
        dirty,
        editorPending,
        setEditorPending,
        getPreviewSnapshot: () => structuredClone({schema_version:1 as const,exported_at:new Date().toISOString(),mode:databaseRevision === null ? "disconnected-preview" as const : "database-draft" as const,...(databaseRevision === null ? {} : {revision:databaseRevision}),...data}),
        update,
        exportPreview,
        databaseStatus,
        databaseRevision,
        databaseBusy,
        databaseError,
        databaseMessage,
        checkDatabaseStatus,
        loadDatabase: () => runDatabase("load"),
        saveDatabase: () => runDatabase("save"),
        publishDatabase: () => runDatabase("publish"),
        reviewDatabaseLink: (id, url) => runDatabase("review", { id, url }),
        recovery: seed.recovery,
        warnings: seed.warnings,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function usePreview() {
  const context = useContext(Context);
  if (!context) throw new Error("PreviewProvider is required.");
  return context;
}
