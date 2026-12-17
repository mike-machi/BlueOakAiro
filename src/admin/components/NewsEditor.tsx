import { useState, useEffect, type FormEvent } from "react";
import { Plus, Pencil, Pin, PinOff } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { NativeSelect } from "../../components/ui/native-select";
import { useSectionEditor as usePreview, useSectionControls } from "../data/SectionEditorProvider";
import type { NewsRecord } from "../data/contracts";
import {
  newId,
  safeContentUrl,
  validDate,
  displayDate,
} from "../data/validation";
import {
  Field,
  StatusBadge,
  EmptyState,
  PreviewDialog,
  RecordActions,
  PublishControl,
} from "./EditorUI";
const newsCategories = [
  "announcement",
  "news",
  "event",
  "achievement",
] as const;
export default function NewsEditor() {
  const editor = usePreview();
  const { setEditorPending } = editor;
  const { announcements, update, databaseBusy } = editor;
  const sectionControls = useSectionControls();
  const databaseMode = Boolean(sectionControls?.sectionMode);
  const locked = Boolean(databaseBusy || (databaseMode && (sectionControls?.sectionUncertain || !sectionControls?.sectionPublicEnabled)));
  const recordActionsLocked = locked || (databaseMode && sectionControls?.sectionRevision === 0);
  async function persist(value:NewsRecord[],fieldMode?:'pin') {
    if(sectionControls?.sectionMode)return sectionControls.commitSection('announcements',value,fieldMode);
    update('announcements',value);return true;
  }
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("active");
  const [category, setCategory] = useState("all");
  const [draft, setDraft] = useState<NewsRecord | null>(null);
  const [preview, setPreview] = useState<NewsRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(()=>{setEditorPending(Boolean(draft || databaseBusy));return()=>setEditorPending(false);},[draft, databaseBusy, setEditorPending]);
  const shown = announcements
    .filter(
      (n) =>
        (category === "all" || n.category === category) &&
        (status === "active"
          ? n.status !== "archived"
          : status === "all" || n.status === status) &&
        `${n.title} ${n.description}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort(
      (a, b) =>
        Number(b.pinned) - Number(a.pinned) || b.date.localeCompare(a.date),
    );
  function add() {
    setDraft({
      id: newId("news"),
      title: "",
      description: "",
      date: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, "0")}-${String(new Date().getDate()).padStart(2, "0")}`,
      category: "announcement",
      pinned: false,
      status: "draft",
      updated_at: null,
    });
    setError("");
    setNotice("");
  }
  const patch = (values: Partial<NewsRecord>) => {
    setDraft((d) => (d ? { ...d, ...values } : d));
    setError("");
  };
  async function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || locked) return;
    if (!draft.title.trim() || !draft.description.trim()) {
      setError("A title and description are required.");
      return;
    }
    if (!validDate(draft.date)) {
      setError("Choose a valid posting date.");
      return;
    }
    if (draft.link && !safeContentUrl(draft.link.trim())) {
      setError(
        "Use an HTTPS link or an existing site-relative path beginning with /.",
      );
      return;
    }
    const next: NewsRecord = {
      ...draft,
      title: draft.title.trim(),
      description: draft.description.trim(),
      link: draft.link?.trim() || undefined,
      status: draft.status === 'archived' ? 'archived' : 'draft',
      updated_at: new Date().toISOString(),
    };
    if(!await persist(announcements.some(n=>n.id===next.id)?announcements.map(n=>n.id===next.id?next:n):[...announcements,next]))return;
    setDraft(null);
    setNotice(databaseMode?'Saved and updated the public announcements. No separate Publish step is needed.':'Changes added to the workspace. Save drafts, then publish to update the public pages.');
  }
  async function archive(record: NewsRecord) {
    if(recordActionsLocked)return;
    setNotice('');
    const next=record.status==='archived'?'draft' as const:'archived' as const;
    if(!await persist(announcements.map(n=>n.id===record.id?{...n,status:next,updated_at:new Date().toISOString()}:n)))return;
    setNotice(databaseMode?'Change saved and applied to the public website.':'Archive status changed in the preview workspace.');
  }
  async function pin(record: NewsRecord) {
    if(recordActionsLocked)return;
    setNotice('');
    if(!await persist(announcements.map(n=>n.id===record.id?{...n,pinned:!n.pinned,status:'draft' as const,updated_at:new Date().toISOString()}:n),'pin'))return;
    setNotice(databaseMode?'Pinning saved and applied to the public website.':'Pinning updated in the preview workspace.');
  }
  return (
    <section className="admin-page" aria-labelledby="news-heading">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">Communications / School updates</p>
          <h1 id="news-heading">News &amp; Announcements</h1>
          <p className="admin-muted">
            {databaseMode?'Save & Update makes your selected announcement public in one action. Pin, archive and restore actions also update the website immediately.':'Prepare timely school updates in the preview workspace.'}
          </p>
        </div>
        <Button onClick={add} disabled={!!draft || locked}>
          <Plus size={16} />
          New posting
        </Button>
      </header>
      <PublishControl section="announcements" editing={draft!==null} />
      {notice && (
        <p className="admin-banner" role="status">
          {notice}
        </p>
      )}
      {draft && (
        <form
          className="admin-panel admin-stack"
          onSubmit={save}
          aria-label="Announcement editor"
        >
          <fieldset disabled={Boolean(databaseBusy)} className="contents">
          <div className="admin-row admin-between">
            <h2>
              {announcements.some((n) => n.id === draft.id)
                ? "Edit posting"
                : "New posting"}
            </h2>
            {databaseMode?<span className="admin-badge">Unsaved edit</span>:<StatusBadge status="draft" />}
          </div>
          <Field label="Title *" htmlFor="news-title">
            <Input
              autoFocus
              id="news-title"
              required
              maxLength={250}
              value={draft.title}
              onChange={(e) => patch({ title: e.target.value })}
            />
          </Field>
          <Field
            label="Description *"
            htmlFor="news-description"
            hint="Plain text; line breaks are preserved in the preview."
          >
            <Textarea
              id="news-description"
              required
              maxLength={15000}
              value={draft.description}
              onChange={(e) => patch({ description: e.target.value })}
            />
          </Field>
          <div className="admin-grid-two">
            <Field label="Posting date *" htmlFor="news-date">
              <Input
                id="news-date"
                type="date"
                required
                value={draft.date}
                onChange={(e) => patch({ date: e.target.value })}
              />
            </Field>
            <Field label="Category" htmlFor="news-category">
              <NativeSelect
                id="news-category"
                value={draft.category}
                onChange={(e) =>
                  patch({ category: e.target.value as NewsRecord["category"] })
                }
              >
                {newsCategories.map((c) => (
                  <option key={c} value={c}>
                    {c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Link (optional)" htmlFor="news-link">
              <Input
                id="news-link"
                value={draft.link || ""}
                onChange={(e) => patch({ link: e.target.value })}
              />
            </Field>
            <Field label="Display priority" htmlFor="news-pinned">
              <NativeSelect
                id="news-pinned"
                value={draft.pinned ? "pinned" : "normal"}
                onChange={(e) => patch({ pinned: e.target.value === "pinned" })}
              >
                <option value="normal">Normal — date order</option>
                <option value="pinned">Pinned — above other postings</option>
              </NativeSelect>
            </Field>
          </div>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-inline-actions">
            <Button type="submit" disabled={locked}>{databaseBusy?'Updating…':databaseMode?'Save & Update':'Save preview draft'}</Button>
            <Button variant="outline" onClick={() => setPreview(draft)}>
              Preview posting
            </Button>
            <Button
              variant="ghost"
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
          </fieldset>
        </form>
      )}
      <div className="admin-toolbar">
        <Field label="Search postings" htmlFor="news-search">
          <Input
            id="news-search"
            placeholder="Title or description"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>
        <Field label="Category" htmlFor="news-category-filter">
          <NativeSelect
            id="news-category-filter"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {newsCategories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Status" htmlFor="news-status">
          <NativeSelect
            id="news-status"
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
        {shown.length} of {announcements.length} postings · pinned first, then
        newest date.
      </p>
      {!shown.length ? (
        <EmptyState
          title={
            announcements.length ? "No postings match" : "No announcements yet"
          }
          action={
            <Button
              variant="outline"
              onClick={() => {
                if (announcements.length) {
                  setQuery("");
                  setCategory("all");
                  setStatus("active");
                } else add();
              }}
            >
              {announcements.length ? "Reset filters" : "New posting"}
            </Button>
          }
        >
          {announcements.length
            ? "Try a different search, category, or status."
            : "Create a school update to preview it here."}
        </EmptyState>
      ) : (
        <div className="admin-stack">
          {shown.map((item) => (
            <article key={item.id} className="admin-panel admin-stack">
              <div className="admin-row admin-between">
                <p className="admin-eyebrow">
                  {item.category} · {displayDate(item.date)}
                  {item.pinned ? " · Pinned" : ""}
                </p>
                <StatusBadge status={item.status} />
              </div>
              <h3 className="admin-record-title">{item.title}</h3>
              <p className="admin-muted">
                {item.description.slice(0, 220)}
                {item.description.length > 220 ? "…" : ""}
              </p>
              <div className="admin-row admin-between">
                <div className="admin-inline-actions">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!!draft || locked}
                    onClick={() => {
                      setDraft({ ...item });
                      setError("");
                    }}
                  >
                    <Pencil size={15} />
                    Edit
                  </Button>
                  {item.status !== "archived" && (
                    <Button variant="ghost" size="sm" disabled={recordActionsLocked || !!draft} onClick={() => void pin(item)}>
                      {item.pinned ? <PinOff size={15} /> : <Pin size={15} />}{" "}
                      {item.pinned ? "Unpin" : "Pin"}
                    </Button>
                  )}
                </div>
                <RecordActions
                  disabled={recordActionsLocked || !!draft}
                  archived={item.status === "archived"}
                  onArchive={() => archive(item)}
                  onPreview={() => setPreview(item)}
                />
              </div>
            </article>
          ))}
        </div>
      )}

      <PreviewDialog
        open={!!preview}
        onOpenChange={(open) => !open && setPreview(null)}
        title="News posting preview"
      >
        {preview && (
          <article className="admin-panel admin-stack">
            <p className="admin-eyebrow">
              {preview.category} · {displayDate(preview.date)}
              {preview.pinned ? " · Pinned" : ""}
            </p>
            <h3>{preview.title || "Title not entered"}</h3>
            <p>{preview.description || "Description not entered"}</p>
            {preview.link &&
              (safeContentUrl(preview.link) ? (
                <a
                  href={preview.link}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Read more
                </a>
              ) : (
                <p className="admin-error">
                  The link is invalid and cannot be opened.
                </p>
              ))}
          </article>
        )}
      </PreviewDialog>
    </section>
  );
}
