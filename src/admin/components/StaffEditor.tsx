import { useState, useEffect, type FormEvent } from "react";
import {
  Plus,
  Pencil,
  ArrowUp,
  ArrowDown,
  Users,
  FolderPen,
} from "lucide-react";
import { Button } from "../../components/ui/button";
import { Input } from "../../components/ui/input";
import { Textarea } from "../../components/ui/textarea";
import { NativeSelect } from "../../components/ui/native-select";
import { useSectionEditor as usePreview } from "../data/SectionEditorProvider";
import type {
  StaffRecord,
  StaffGroup,
  PublicationStatus,
} from "../data/contracts";
import { newId, safeContentUrl } from "../data/validation";
import {
  Field,
  StatusBadge,
  EmptyState,
  PreviewDialog,
  RecordActions,
  PublishControl,
} from "./EditorUI";

import PhotoField from "./PhotoField";
import { adminPhotoSource } from "../../lib/photos";
export default function StaffEditor() {
  const editor = usePreview();
  const { staff, categories, update, databaseStatus, databaseRevision, databaseBusy, setEditorPending } = editor;
  const databaseMode = 'sectionMode' in editor && editor.sectionMode;
  const [photoBusy,setPhotoBusy] = useState(false);
  const [photoPending,setPhotoPending] = useState(false);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("active");
  const [draft, setDraft] = useState<StaffRecord | null>(null);
  const [preview, setPreview] = useState<StaffRecord | null>(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [categoryDrafts, setCategoryDrafts] = useState<StaffGroup[] | null>(
    null,
  );
  const editorOpen = draft !== null || categoryDrafts !== null;
  useEffect(() => { setEditorPending(editorOpen); return () => setEditorPending(false); }, [editorOpen,setEditorPending]);
  const orderedCategories = [...categories].sort(
    (a, b) => a.sort_order - b.sort_order,
  );
  const shown = staff
    .filter(
      (s) =>
        (category === "all" || s.category_id === category) &&
        (status === "active"
          ? s.status !== "archived"
          : status === "all" || s.status === status) &&
        `${s.name} ${s.title} ${s.credentials || ""}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort(
      (a, b) =>
        (categories.find((c) => c.id === a.category_id)?.sort_order ?? 0) -
          (categories.find((c) => c.id === b.category_id)?.sort_order ?? 0) ||
        a.sort_order - b.sort_order,
    );
  const patch = (values: Partial<StaffRecord>) => {
    setDraft((d) => (d ? { ...d, ...values } : d));
    setError("");
  };
  function add() {
    setDraft({
      id: newId("staff"),
      name: "",
      title: "",
      category_id:
        category === "all" ? orderedCategories[0]?.id || "" : category,
      sort_order: staff.length,
      status: "draft",
      updated_at: null,
    });
    setError("");
    setNotice("");
  }
  function save(event: FormEvent) {
    event.preventDefault();
    if (!draft || photoBusy || photoPending || databaseBusy) return;
    if (
      !draft.name.trim() ||
      !draft.title.trim() ||
      !categories.some((c) => c.id === draft.category_id)
    ) {
      setError("Name, title, and a valid category are required.");
      return;
    }
    if (draft.image && !safeContentUrl(draft.image.trim())) {
      setError(
        "Photo must use an HTTPS URL or a site-relative path beginning with /.",
      );
      return;
    }
    if (draft.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(draft.email.trim())) {
      setError("Enter a valid email address.");
      return;
    }
    if (
      draft.joinedYear !== undefined &&
      (!Number.isInteger(draft.joinedYear) ||
        draft.joinedYear < 1990 ||
        draft.joinedYear > new Date().getFullYear() + 1)
    ) {
      setError("Enter a valid joined year from 1990 through next year.");
      return;
    }
    const saved: StaffRecord = {
      ...draft,
      name: draft.name.trim(),
      title: draft.title.trim(),
      email: draft.email?.trim() || undefined,
      image: draft.image?.trim() || undefined,
      imageAlt: draft.image ? draft.imageAlt?.trim() || undefined : undefined,
      bio: draft.bio?.trim() || undefined,
      credentials: draft.credentials?.trim() || undefined,
      status: "draft",
      updated_at: new Date().toISOString(),
    };
    update(
      "staff",
      staff.some((s) => s.id === saved.id)
        ? staff.map((s) => (s.id === saved.id ? saved : s))
        : [...staff, saved],
    );
    setDraft(null);
    setNotice(
      "Preview draft updated in this session only. Nothing was published.",
    );
  }
  function changeStatus(record: StaffRecord) {
    const next: PublicationStatus =
      record.status === "archived" ? "draft" : "archived";
    update(
      "staff",
      staff.map((s) =>
        s.id === record.id
          ? { ...s, status: next, updated_at: new Date().toISOString() }
          : s,
      ),
    );
    setNotice(
      next === "archived"
        ? "Archived in preview only. You can restore it using the Archived filter."
        : "Restored as a preview draft.",
    );
  }
  function move(record: StaffRecord, direction: number) {
    const members = staff
      .filter(
        (s) => s.category_id === record.category_id && s.status !== "archived",
      )
      .sort((a, b) => a.sort_order - b.sort_order);
    const index = members.findIndex((s) => s.id === record.id);
    const other = index + direction;
    if (other < 0 || other >= members.length) return;
    [members[index], members[other]] = [members[other], members[index]];
    const positions = new Map(members.map((s, i) => [s.id, i]));
    update(
      "staff",
      staff.map((s) =>
        positions.has(s.id)
          ? {
              ...s,
              sort_order: positions.get(s.id)!,
              status: "draft" as const,
              updated_at: new Date().toISOString(),
            }
          : s,
      ),
    );
    setNotice("Display order changed in preview only.");
  }
  function saveCategories() {
    if (!categoryDrafts) return;
    if (categoryDrafts.some((c) => !c.name.trim())) {
      setError("Every category needs a name.");
      return;
    }
    if (
      new Set(categoryDrafts.map((c) => c.name.trim().toLowerCase())).size !==
      categoryDrafts.length
    ) {
      setError("Category names must be distinct.");
      return;
    }
    update(
      "categories",
      categoryDrafts.map((c, i) => ({
        ...c,
        name: c.name.trim(),
        sort_order: i,
      })),
    );
    setCategoryDrafts(null);
    setError("");
    setNotice("Categories updated in this preview session.");
  }
  return (
    <section className="admin-page" aria-labelledby="staff-heading">
      <header className="admin-page-header">
        <div>
          <p className="admin-eyebrow">People / Directory</p>
          <h1 id="staff-heading">Faculty &amp; Staff</h1>
          <p className="admin-muted">
            Manage the people behind Blue Oak. Edits remain in this preview
            session.
          </p>
        </div>
        <div className="admin-inline-actions">
          <Button
            variant="outline"
            onClick={() => {
              setCategoryDrafts(structuredClone(orderedCategories));
              setError("");
            }}
          >
            <FolderPen size={16} />
            Categories
          </Button>
          <Button onClick={add} disabled={!categories.length || !!draft}>
            <Plus size={16} />
            Add person
          </Button>
        </div>
      </header>
      {notice && (
        <p className="admin-banner" role="status">
          {notice}
        </p>
      )}
      {categoryDrafts && (
        <section
          className="admin-panel admin-stack"
          aria-label="Manage categories"
        >
          <h2>Directory categories</h2>
          <p className="admin-help">
            Rename or reorder categories. Existing people keep their category
            association. No categories are deleted.
          </p>
          {categoryDrafts.map((c, i) => (
            <div className="admin-row" key={c.id}>
              <Field label={`Category ${i + 1}`} htmlFor={`category-${c.id}`}>
                <Input
                  id={`category-${c.id}`}
                  value={c.name}
                  onChange={(e) =>
                    setCategoryDrafts(
                      categoryDrafts.map((x) =>
                        x.id === c.id ? { ...x, name: e.target.value } : x,
                      ),
                    )
                  }
                />
              </Field>
              <Button
                variant="outline"
                size="icon"
                disabled={i === 0}
                aria-label={`Move ${c.name || "category"} up`}
                onClick={() => {
                  const next = [...categoryDrafts];
                  [next[i - 1], next[i]] = [next[i], next[i - 1]];
                  setCategoryDrafts(next);
                }}
              >
                <ArrowUp size={16} />
              </Button>
              <Button
                variant="outline"
                size="icon"
                disabled={i === categoryDrafts.length - 1}
                aria-label={`Move ${c.name || "category"} down`}
                onClick={() => {
                  const next = [...categoryDrafts];
                  [next[i + 1], next[i]] = [next[i], next[i + 1]];
                  setCategoryDrafts(next);
                }}
              >
                <ArrowDown size={16} />
              </Button>
            </div>
          ))}
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-inline-actions">
            <Button
              variant="outline"
              onClick={() =>
                setCategoryDrafts([
                  ...categoryDrafts,
                  {
                    id: newId("category"),
                    name: "",
                    sort_order: categoryDrafts.length,
                  },
                ])
              }
            >
              <Plus size={15} />
              Add category
            </Button>
            <Button onClick={saveCategories}>Apply to preview</Button>
            <Button
              variant="ghost"
              onClick={() => {
                setCategoryDrafts(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </section>
      )}
      {draft && (
        <form
          className="admin-panel admin-stack"
          onSubmit={save}
          aria-label="Staff editor"
        >
          <div className="admin-row admin-between">
            <h2>
              {staff.some((s) => s.id === draft.id)
                ? "Edit person"
                : "New person"}
            </h2>
            <StatusBadge status="draft" />
          </div>
          <div className="admin-grid-two">
            <Field label="Full name *" htmlFor="staff-name">
              <Input
                autoFocus
                id="staff-name"
                required
                maxLength={200}
                value={draft.name}
                onChange={(e) => patch({ name: e.target.value })}
              />
            </Field>
            <Field label="Title *" htmlFor="staff-title">
              <Input
                id="staff-title"
                required
                maxLength={200}
                value={draft.title}
                onChange={(e) => patch({ title: e.target.value })}
              />
            </Field>
            <Field label="Category *" htmlFor="staff-category">
              <NativeSelect
                id="staff-category"
                required
                value={draft.category_id}
                onChange={(e) =>
                  patch({
                    category_id: e.target.value,
                    sort_order: staff.filter(
                      (s) => s.category_id === e.target.value,
                    ).length,
                  })
                }
              >
                {orderedCategories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </NativeSelect>
            </Field>
            <Field label="Email" htmlFor="staff-email">
              <Input
                id="staff-email"
                type="email"
                value={draft.email || ""}
                onChange={(e) => patch({ email: e.target.value })}
              />
            </Field>
            <Field label="Credentials" htmlFor="staff-credentials">
              <Input
                id="staff-credentials"
                value={draft.credentials || ""}
                onChange={(e) => patch({ credentials: e.target.value })}
              />
            </Field>
            <Field label="Phone extension" htmlFor="staff-phone">
              <Input
                id="staff-phone"
                value={draft.phoneExt || ""}
                onChange={(e) => patch({ phoneExt: e.target.value })}
              />
            </Field>
            <Field label="Joined year" htmlFor="staff-year">
              <Input
                id="staff-year"
                type="number"
                min={1990}
                max={new Date().getFullYear() + 1}
                value={draft.joinedYear ?? ""}
                onChange={(e) =>
                  patch({
                    joinedYear: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
              />
            </Field>
          </div>
          <Field
            label="Photo URL"
            htmlFor="staff-photo"
            hint="HTTPS or an existing site-relative path. Photo storage is controlled separately below."
          >
            <Input
              id="staff-photo"
              value={draft.image || ""}
              onChange={(e) => patch({ image: e.target.value })}
            />
          </Field>
          <PhotoField key={draft.id} image={draft.image} imageAlt={draft.imageAlt} name={draft.name}
            enabled={databaseStatus?.authentication_configured === true && databaseStatus.photo_uploads_enabled === true && databaseRevision !== null && !databaseBusy}
            onChange={patch} onBusyChange={setPhotoBusy} onPendingChange={setPhotoPending} />
          <Field label="Biography" htmlFor="staff-bio">
            <Textarea
              id="staff-bio"
              maxLength={10000}
              value={draft.bio || ""}
              onChange={(e) => patch({ bio: e.target.value })}
            />
          </Field>
          {error && (
            <p className="admin-error" role="alert">
              {error}
            </p>
          )}
          <div className="admin-inline-actions">
            <Button type="submit" disabled={photoBusy || photoPending || databaseBusy}>{databaseMode?'Add changes to workspace':'Save preview draft'}</Button>
            <Button
              variant="outline"
              onClick={() => {
                setPreview(draft);
              }}
            >
              Preview card
            </Button>
            <Button
              variant="ghost"
              disabled={photoBusy || databaseBusy}
              onClick={() => {
                setDraft(null);
                setError("");
              }}
            >
              Cancel
            </Button>
          </div>
        </form>
      )}
      <div className="admin-toolbar">
        <Field label="Search people" htmlFor="staff-search">
          <Input
            id="staff-search"
            placeholder="Name, title, or credentials"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </Field>
        <Field label="Category" htmlFor="staff-filter-category">
          <NativeSelect
            id="staff-filter-category"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            <option value="all">All categories</option>
            {orderedCategories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </NativeSelect>
        </Field>
        <Field label="Status" htmlFor="staff-status">
          <NativeSelect
            id="staff-status"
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
        {shown.length} of {staff.length} people · {databaseMode?'MySQL drafts; the public directory changes only when you publish.':'published snapshots come from existing content, not a live connection.'}
      </p>
      {!shown.length ? (
        <EmptyState
          title={
            staff.length
              ? "No people match these filters"
              : "Start your directory"
          }
          action={
            <Button
              variant="outline"
              onClick={() => {
                setQuery("");
                setCategory("all");
                setStatus("active");
                if (!staff.length) add();
              }}
            >
              {staff.length ? "Reset filters" : "Add person"}
            </Button>
          }
        >
          {staff.length
            ? "Try another name, category, or status."
            : "Add a person to preview their directory entry."}
        </EmptyState>
      ) : (
        <div className="admin-stack">
          {shown.map((person) => {
            const peers = staff
              .filter(
                (s) =>
                  s.category_id === person.category_id &&
                  s.status !== "archived",
              )
              .sort((a, b) => a.sort_order - b.sort_order);
            const index = peers.findIndex((s) => s.id === person.id);
            return (
              <article className="admin-panel admin-stack" key={person.id}>
                <div className="admin-row admin-between">
                  <div>
                    <p className="admin-eyebrow">
                      {categories.find((c) => c.id === person.category_id)
                        ?.name || "Uncategorized"}
                    </p>
                    <h3 className="admin-record-title">{person.name}</h3>
                    <p className="admin-muted">
                      {person.title}
                      {person.credentials ? ` · ${person.credentials}` : ""}
                    </p>
                  </div>
                  <StatusBadge status={person.status} />
                </div>
                <div className="admin-row admin-between">
                  <div className="admin-inline-actions">
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={!!draft}
                      onClick={() => {
                        setDraft({ ...person });
                        setError("");
                      }}
                    >
                      <Pencil size={15} />
                      Edit
                    </Button>
                    {person.status !== "archived" && (
                      <>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Move ${person.name} up`}
                          disabled={index <= 0}
                          onClick={() => move(person, -1)}
                        >
                          <ArrowUp size={15} />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          aria-label={`Move ${person.name} down`}
                          disabled={index === peers.length - 1}
                          onClick={() => move(person, 1)}
                        >
                          <ArrowDown size={15} />
                        </Button>
                      </>
                    )}
                  </div>
                  <RecordActions
                    archived={person.status === "archived"}
                    onArchive={() => changeStatus(person)}
                    onPreview={() => setPreview(person)}
                  />
                </div>
              </article>
            );
          })}
        </div>
      )}
      <PublishControl section="staff" editing={draft!==null||categoryDrafts!==null} />
      <PreviewDialog
        open={!!preview}
        onOpenChange={(open) => !open && setPreview(null)}
        title="Faculty & Staff card preview"
      >
        {preview && (
          <article className="admin-panel admin-stack">
            {preview.image && safeContentUrl(preview.image) && (
              <img
                src={adminPhotoSource(preview.image)}
                alt={preview.imageAlt || preview.name}
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            )}
            <Users size={24} aria-hidden="true" />
            <div>
              <h3>{preview.name || "Name not entered"}</h3>
              <p>{preview.title || "Title not entered"}</p>
              <p className="admin-muted">{preview.credentials}</p>
            </div>
            {preview.bio && <p>{preview.bio}</p>}
            {preview.email && <p>{preview.email}</p>}
            {preview.phoneExt && (
              <p className="admin-help">Phone extension {preview.phoneExt}</p>
            )}
            {preview.joinedYear && (
              <p className="admin-help">
                Joined Blue Oak in {preview.joinedYear}
              </p>
            )}
          </article>
        )}
      </PreviewDialog>
    </section>
  );
}
