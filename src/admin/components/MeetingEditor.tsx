import { useState, type FormEvent, type ChangeEvent } from "react";
import {
  Plus,
  Pencil,
  ArrowUp,
  ArrowDown,
  FileText,
  Upload,
  Archive,
  RotateCcw,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { NativeSelect } from "../../components/ui/native-select";
import { useMeetingsEditor, useMeetingsControls } from "../data/MeetingsEditorProvider";
import type {
  MeetingRecord,
  DocumentRecord,
  DocumentType,
} from "../data/contracts";
import {
  newId,
  safeContentUrl,
  validDate,
  fiscalYear,
  displayDate,
  validatePdf,
} from "../data/validation";
import {
  Field,
  StatusBadge,
  EmptyState,
  PreviewDialog,
  RecordActions,
} from "./EditorUI";
import MeetingsPublishControl from "./MeetingsPublishControl";
const types: DocumentType[] = ["agenda", "minutes", "packet"];
const typeLabel = (type: DocumentType) => type[0].toUpperCase() + type.slice(1);
function newDocument(): DocumentRecord {
  return {
    id: newId("document"),
    type: "agenda",
    title: "Agenda",
    part: null,
    sort_order: 0,
    url: "",
    original_filename: null,
    size_bytes: null,
    upload_state: "not_uploaded",
    version: 1,
    status: "draft",
    updated_at: null,
  };
}
export default function MeetingEditor() {
  const controls = useMeetingsControls();
  const { meetings, committees, update } = useMeetingsEditor();
  // Show loading state while the section is being fetched from the database.
  if (controls?.meetingsMode && !controls.meetingsReady) {
    return (
      <section className="admin-panel admin-stack" aria-label="Loading section drafts">
        <h2>Loading saved Agendas &amp; Minutes drafts</h2>
        {controls.meetingsError
          ? <p role="alert" className="admin-error">{controls.meetingsError}</p>
          : <div role="status" className="admin-loading" />}
        <Button variant="outline" disabled={controls.meetingsBusy} onClick={() => void controls.reloadMeetings()}>Retry loading</Button>
      </section>
    );
  }
  const [committee, setCommittee] = useState("all");
  const [year, setYear] = useState("all");
  const [status, setStatus] = useState("active");
  const [query, setQuery] = useState("");
  const [draft, setDraft] = useState<MeetingRecord | null>(null);
  const [preview, setPreview] = useState<MeetingRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const years = [...new Set(meetings.map((m) => fiscalYear(m.date)))]
    .sort()
    .reverse();
  const shown = meetings
    .filter(
      (m) =>
        (committee === "all" || m.committee_id === committee) &&
        (year === "all" || fiscalYear(m.date) === year) &&
        (status === "active"
          ? m.status !== "archived"
          : status === "all" || m.status === status) &&
        `${m.date} ${displayDate(m.date)} ${m.note} ${committees.find((c) => c.id === m.committee_id)?.name || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));
  function add() {
    setDraft({
      id: newId("meeting"),
      committee_id: committee === "all" ? committees[0]?.id || "" : committee,
      date: "",
      note: "",
      documents: [],
      status: "draft",
      updated_at: null,
    });
    setError("");
    setNotice("");
  }
  function patch(values: Partial<MeetingRecord>) {
    setDraft((d) => (d ? { ...d, ...values } : d));
    setError("");
  }
  function patchDocument(id: string, values: Partial<DocumentRecord>) {
    setDraft((d) =>
      d
        ? {
            ...d,
            documents: d.documents.map((doc) =>
              doc.id === id
                ? {
                    ...doc,
                    ...values,
                    status: values.status ?? "draft",
                    updated_at: new Date().toISOString(),
                  }
                : doc,
            ),
          }
        : d,
    );
    setError("");
  }
  function addDocument() {
    if (!draft) return;
    patch({
      documents: [
        ...draft.documents,
        { ...newDocument(), sort_order: draft.documents.length },
      ],
    });
  }
  function inspectFiles(event: ChangeEvent<HTMLInputElement>) {
    if (!draft) return;
    const selected = Array.from(event.target.files || []);
    const errors: string[] = [];
    const docs: DocumentRecord[] = [];
    for (const file of selected) {
      const validation = validatePdf(file);
      if (validation) {
        errors.push(validation);
        continue;
      }
      if (
        [...draft.documents, ...docs].some(
          (d) =>
            d.status !== "archived" &&
            d.original_filename === file.name &&
            d.size_bytes === file.size,
        )
      ) {
        errors.push(`${file.name}: already selected in this meeting.`);
        continue;
      }
      docs.push({
        ...newDocument(),
        type: "packet",
        title: file.name.replace(/\.pdf$/i, ""),
        original_filename: file.name,
        size_bytes: file.size,
        sort_order: draft.documents.length + docs.length,
      });
    }
    if (docs.length) patch({ documents: [...draft.documents, ...docs] });
    setError(errors.join(" "));
    setNotice(
      docs.length
        ? `${docs.length} file name${docs.length === 1 ? "" : "s"} inspected locally. No file contents were read or uploaded.`
        : "",
    );
    event.target.value = "";
  }
  function reorder(index: number, direction: number) {
    if (!draft) return;
    const other = index + direction;
    if (other < 0 || other >= draft.documents.length) return;
    const docs = [...draft.documents];
    [docs[index], docs[other]] = [docs[other], docs[index]];
    patch({ documents: docs.map((d, i) => ({ ...d, sort_order: i })) });
  }
  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft) return;
    if (
      !committees.some((c) => c.id === draft.committee_id) ||
      !validDate(draft.date)
    ) {
      setError("Choose a council/committee and a valid actual meeting date.");
      return;
    }
    if (
      meetings.some(
        (m) =>
          m.id !== draft.id &&
          m.status !== "archived" &&
          m.committee_id === draft.committee_id &&
          m.date === draft.date &&
          m.note.trim().toLowerCase() === draft.note.trim().toLowerCase(),
      )
    ) {
      setError(
        "A meeting with the same committee, date, and note already exists. Edit it, or enter a distinct note for a separate special meeting.",
      );
      return;
    }
    for (const doc of draft.documents.filter((d) => d.status !== "archived")) {
      if (!doc.title.trim()) {
        setError("Give every active attachment a display title.");
        return;
      }
      if (doc.url && !safeContentUrl(doc.url.trim())) {
        setError(
          `${doc.title}: use an HTTPS link or an existing /docs/... path.`,
        );
        return;
      }
      if (
        doc.part !== null &&
        (!Number.isInteger(doc.part) || doc.part < 1 || doc.type !== "packet")
      ) {
        setError(
          "Packet part numbers must be whole numbers of 1 or greater and apply only to packets.",
        );
        return;
      }
      if (doc.original_filename && doc.url) {
        setError(
          "A locally selected file cannot also claim an existing hosted URL. Add a separate existing-link attachment instead.",
        );
        return;
      }
    }
    const next: MeetingRecord = {
      ...draft,
      note: draft.note.trim(),
      status: "draft",
      updated_at: new Date().toISOString(),
      documents: draft.documents.map((d, i) => ({
        ...d,
        title: d.title.trim(),
        url: d.url.trim(),
        sort_order: i,
        upload_state: d.url ? "existing_link" : "not_uploaded",
      })),
    };
    update(
      "meetings",
      meetings.some((m) => m.id === next.id)
        ? meetings.map((m) => (m.id === next.id ? next : m))
        : [...meetings, next],
    );
    setDraft(null);
    setError("");
    setNotice(
      "Meeting draft updated in this preview session only. No files were uploaded and nothing was published.",
    );
  }
  function archive(meeting: MeetingRecord) {
    const next =
      meeting.status === "archived"
        ? ("draft" as const)
        : ("archived" as const);
    update(
      "meetings",
      meetings.map((m) =>
        m.id === meeting.id
          ? { ...m, status: next, updated_at: new Date().toISOString() }
          : m,
      ),
    );
    setNotice(
      next === "archived"
        ? "Meeting archived in preview. Existing public links remain unchanged."
        : "Meeting restored as a preview draft.",
    );
  }
  const duplicateTypes = draft
    ? types.filter(
        (type) =>
          draft.documents.filter(
            (d) =>
              d.type === type && d.status !== "archived" && d.part === null,
          ).length > 1,
      )
    : [];
  return (
    <section className="admin-page" aria-labelledby="meetings-heading">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Governance / Meeting records</p>
          <h1 id="meetings-heading">Agendas &amp; Minutes</h1>
          <p className="admin-muted">
            Organize actual meetings and their attachments. Monthly placeholder
            slots are not meeting records.
          </p>
        </div>
        <Button onClick={add} disabled={!!draft}>
          <Plus size={16} />
          New meeting
        </Button>
      </header>
      {notice && (
        <p className="admin-banner" role="status">
          {notice}
        </p>
      )}
      {draft && (
        <form
          className="admin-panel admin-stack"
          onSubmit={save}
          aria-label="Meeting editor"
        >
          <div className="admin-row admin-between">
            <h2>
              {meetings.some((m) => m.id === draft.id)
                ? "Edit meeting"
                : "New meeting"}
            </h2>
            <StatusBadge status="draft" />
          </div>
          <div className="admin-grid-two">
            <Field label="Council / committee *" htmlFor="meeting-committee">
              <NativeSelect
                id="meeting-committee"
                required
                value={draft.committee_id}
                onChange={(e) => patch({ committee_id: e.target.value })}
              >
                {committees.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.abbreviation} — {c.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field
              label="Actual meeting date *"
              htmlFor="meeting-date"
              hint={`Fiscal year: ${fiscalYear(draft.date)} (July–June)`}
            >
              <Input
                id="meeting-date"
                type="date"
                required
                value={draft.date}
                onChange={(e) => patch({ date: e.target.value })}
              />
            </Field>
          </div>
          <Field
            label="Meeting note / title"
            htmlFor="meeting-note"
            hint="Use a distinguishing note for special meetings held on the same day."
          >
            <Textarea
              id="meeting-note"
              maxLength={1000}
              value={draft.note}
              onChange={(e) => patch({ note: e.target.value })}
            />
          </Field>
          <section
            className="admin-file-zone admin-stack"
            aria-label="PDF workflow preview"
          >
            <div className="admin-row">
              <Upload size={22} />
              <h3>Select PDFs for workflow review</h3>
            </div>
            <p className="admin-muted">
              Only names, sizes, and file types are inspected. File contents are
              not read, uploaded, or saved. The proposed limit is 50 MB per
              file; the actual storage integration is not connected.
            </p>
            <Field
              label="Choose PDFs (local inspection only)"
              htmlFor="meeting-files"
            >
              <Input
                id="meeting-files"
                type="file"
                accept=".pdf,application/pdf"
                multiple
                onChange={inspectFiles}
              />
            </Field>
            <div>
              <Button disabled variant="outline">
                <Upload size={15} />
                Upload unavailable
              </Button>
              <p className="admin-help">
                Live upload, replacement versions, progress, retry, and
                private-file access require separate integration approval.
              </p>
            </div>
          </section>
          <div className="admin-row admin-between">
            <h3>
              Attachments (
              {draft.documents.filter((d) => d.status !== "archived").length}{" "}
              active)
            </h3>
            <Button variant="outline" size="sm" onClick={addDocument}>
              <Plus size={15} />
              Add attachment / existing link
            </Button>
          </div>
          {duplicateTypes.length > 0 && (
            <p className="admin-banner" role="status">
              Review possible duplicates: more than one{" "}
              {duplicateTypes.map(typeLabel).join(", ")} without a part number.
              Use distinct titles or packet part numbers where appropriate.
            </p>
          )}
          {!draft.documents.length && (
            <EmptyState title="No attachments yet">
              Select PDFs to inspect their metadata, or add an attachment with
              an existing hosted link.
            </EmptyState>
          )}
          {draft.documents.map((doc, index) => (
            <section
              className="admin-document admin-stack"
              key={doc.id}
              aria-label={`Attachment ${index + 1}`}
            >
              <div className="admin-row admin-between">
                <p className="admin-document-title">
                  {index + 1}. {doc.title || "Untitled attachment"}
                </p>
                <div className="admin-inline-actions">
                  <StatusBadge status={doc.status} />
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={index === 0}
                    aria-label={`Move attachment ${index + 1} up`}
                    onClick={() => reorder(index, -1)}
                  >
                    <ArrowUp size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    disabled={index === draft.documents.length - 1}
                    aria-label={`Move attachment ${index + 1} down`}
                    onClick={() => reorder(index, 1)}
                  >
                    <ArrowDown size={15} />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      patchDocument(doc.id, {
                        status:
                          doc.status === "archived" ? "draft" : "archived",
                      })
                    }
                  >
                    {doc.status === "archived" ? (
                      <RotateCcw size={15} />
                    ) : (
                      <Archive size={15} />
                    )}{" "}
                    {doc.status === "archived" ? "Restore" : "Archive"}
                  </Button>
                </div>
              </div>
              {doc.status !== "archived" && (
                <>
                  <div className="admin-grid-two">
                    <Field label="Document type" htmlFor={`doc-type-${doc.id}`}>
                      <NativeSelect
                        id={`doc-type-${doc.id}`}
                        value={doc.type}
                        onChange={(e) =>
                          patchDocument(doc.id, {
                            type: e.target.value as DocumentType,
                            part: e.target.value === "packet" ? doc.part : null,
                          })
                        }
                      >
                        {types.map((type) => (
                          <option key={type} value={type}>
                            {typeLabel(type)}
                          </option>
                        ))}
                      </NativeSelect>
                    </Field>
                    <Field
                      label="Display title *"
                      htmlFor={`doc-title-${doc.id}`}
                    >
                      <Input
                        id={`doc-title-${doc.id}`}
                        required
                        maxLength={250}
                        value={doc.title}
                        onChange={(e) =>
                          patchDocument(doc.id, { title: e.target.value })
                        }
                      />
                    </Field>
                    {doc.type === "packet" && (
                      <Field
                        label="Packet part (optional)"
                        htmlFor={`doc-part-${doc.id}`}
                      >
                        <Input
                          id={`doc-part-${doc.id}`}
                          type="number"
                          min={1}
                          step={1}
                          value={doc.part ?? ""}
                          onChange={(e) =>
                            patchDocument(doc.id, {
                              part: e.target.value
                                ? Number(e.target.value)
                                : null,
                            })
                          }
                        />
                      </Field>
                    )}
                  </div>
                  {doc.original_filename ? (
                    <p className="admin-help">
                      <strong>Selected locally — NOT uploaded:</strong>{" "}
                      {doc.original_filename} ·{" "}
                      {((doc.size_bytes || 0) / (1024 * 1024)).toFixed(2)} MB.
                      File contents will not be included in a preview backup.
                    </p>
                  ) : (
                    <Field
                      label="Existing hosted URL (optional)"
                      htmlFor={`doc-url-${doc.id}`}
                      hint="Leave empty to preview an attachment awaiting a future upload. A URL alone does not verify that a file exists."
                    >
                      <Input
                        id={`doc-url-${doc.id}`}
                        value={doc.url}
                        onChange={(e) =>
                          patchDocument(doc.id, {
                            url: e.target.value,
                            upload_state: e.target.value
                              ? "existing_link"
                              : "not_uploaded",
                          })
                        }
                      />
                    </Field>
                  )}
                  <p className="admin-help">
                    {doc.url
                      ? "Existing link — not verified by an upload service."
                      : "Not uploaded — no public download link."}{" "}
                    · Version {doc.version} snapshot
                  </p>
                </>
              )}
            </section>
          ))}
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-inline-actions">
            <Button type="submit">Save preview draft</Button>
            <Button variant="outline" onClick={() => setPreview(draft)}>
              Preview placement
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setDraft(null);
                setError("");
                setNotice("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="admin-toolbar">
        <Field label="Search meetings" htmlFor="meeting-search">
          <Input
            id="meeting-search"
            placeholder="Date, note, or committee"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>
        <Field label="Council / committee" htmlFor="committee-filter">
          <NativeSelect
            id="committee-filter"
            value={committee}
            onChange={(e) => setCommittee(e.target.value)}
          >
            <option value="all">All committees</option>
            {committees.map((c) => (
              <option key={c.id} value={c.id}>
                {c.abbreviation}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Fiscal year" htmlFor="year-filter">
          <NativeSelect
            id="year-filter"
            value={year}
            onChange={(e) => setYear(e.target.value)}
          >
            <option value="all">All fiscal years</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Status" htmlFor="meeting-status">
          <NativeSelect
            id="meeting-status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="active">Active records</option>
            <option value="draft">Preview drafts</option>
            <option value="published">Published snapshots</option>
            <option value="archived">Archived</option>
            <option value="all">All statuses</option>
          </NativeSelect>
        </Field>
      </div>
      <p className="admin-status-line" aria-live="polite">
        {shown.length} actual meetings · all four council/committee areas are
        available.
      </p>
      {!shown.length ? (
        <EmptyState
          title={
            meetings.length
              ? "No meetings match these filters"
              : "No actual meetings yet"
          }
          action={
            <div className="admin-inline-actions">
              <Button
                variant="outline"
                onClick={() => {
                  setQuery("");
                  setCommittee("all");
                  setYear("all");
                  setStatus("active");
                }}
              >
                Reset filters
              </Button>
              <Button onClick={add} disabled={!!draft}>
                New meeting
              </Button>
            </div>
          }
        >
          Choose another committee, date range, or status, or create an actual
          meeting.
        </EmptyState>
      ) : (
        <div className="admin-stack">
          {shown.map((meeting) => (
            <article key={meeting.id} className="admin-panel admin-stack">
              <div className="admin-row admin-between">
                <div>
                  <p className="admin-eyebrow">
                    {
                      committees.find((c) => c.id === meeting.committee_id)
                        ?.abbreviation
                    }{" "}
                    · FY {fiscalYear(meeting.date)}
                  </p>
                  <h3>{displayDate(meeting.date)}</h3>
                  {meeting.note && (
                    <p className="admin-muted">{meeting.note}</p>
                  )}
                </div>
                <StatusBadge status={meeting.status} />
              </div>
              <p className="admin-help">
                {
                  meeting.documents.filter((d) => d.status !== "archived")
                    .length
                }{" "}
                attachments ·{" "}
                {
                  meeting.documents.filter(
                    (d) => d.status !== "archived" && !d.url,
                  ).length
                }{" "}
                without hosted links
              </p>
              <div className="admin-row admin-between">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={!!draft}
                  onClick={() => {
                    setDraft(structuredClone(meeting));
                    setError("");
                    setNotice("");
                  }}
                >
                  <Pencil size={15} />
                  Edit meeting
                </Button>
                <RecordActions
                  archived={meeting.status === "archived"}
                  onArchive={() => archive(meeting)}
                  onPreview={() => setPreview(meeting)}
                />
              </div>
            </article>
          ))}
        </div>
      )}
      <MeetingsPublishControl editing={!!draft} />
      <PreviewDialog
        open={!!preview}
        onOpenChange={(open) => !open && setPreview(null)}
        title="Meeting placement preview"
      >
        {preview && (
          <article className="admin-panel admin-stack">
            <p className="admin-eyebrow">
              {committees.find((c) => c.id === preview.committee_id)?.name} · FY{" "}
              {fiscalYear(preview.date)}
            </p>
            <h3>
              {preview.date
                ? displayDate(preview.date)
                : "Meeting date not entered"}
            </h3>
            {preview.note && <p>{preview.note}</p>}
            {!preview.documents.some((d) => d.status !== "archived") ? (
              <p className="admin-help">No active attachments.</p>
            ) : (
              preview.documents
                .filter((d) => d.status !== "archived")
                .sort((a, b) => a.sort_order - b.sort_order)
                .map((doc) => (
                  <div className="admin-document admin-stack" key={doc.id}>
                    <p className="admin-row">
                      <FileText size={18} />
                      <strong>
                        {doc.title || typeLabel(doc.type)}
                        {doc.part ? ` — Part ${doc.part}` : ""}
                      </strong>
                    </p>
                    {doc.url && safeContentUrl(doc.url) ? (
                      <a
                        href={doc.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Open existing {typeLabel(doc.type).toLowerCase()} link
                      </a>
                    ) : (
                      <p className="admin-help">
                        Not uploaded — no public download link.
                        {doc.original_filename
                          ? ` Selected: ${doc.original_filename}`
                          : ""}
                      </p>
                    )}
                  </div>
                ))
            )}
          </article>
        )}
      </PreviewDialog>
    </section>
  );
}
