import { useRef, type ReactNode } from "react";
import { useSectionControls } from "../data/SectionEditorProvider";
import SectionPublishControl from "./SectionPublishControl";
import { Eye, Archive, RotateCcw, X, LockKeyhole } from "lucide-react";
import { Button } from "../../components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "../../components/ui/dialog";
import { Label } from "../../components/ui/label";
import type { PublicationStatus } from "../data/contracts";
export function Field({
  label,
  htmlFor,
  children,
  hint,
}: {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: string;
}) {
  return (
    <div className="admin-field">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {hint && <p className="admin-help">{hint}</p>}
    </div>
  );
}
export function StatusBadge({ status }: { status: PublicationStatus }) {
  return (
    <span
      className={`admin-badge ${status === "archived" ? "admin-badge-muted" : ""}`}
    >
      {status === "published"
        ? "Published snapshot"
        : status === "archived"
          ? "Archived in preview"
          : "Preview draft"}
    </span>
  );
}
export function EmptyState({
  title,
  children,
  action,
}: {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="admin-empty">
      <h3>{title}</h3>
      <p>{children}</p>
      {action}
    </div>
  );
}
export function PreviewDialog({
  open,
  onOpenChange,
  title,
  description = "Placement preview only. This content has not been published.",
  children,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children: ReactNode;
}) {
  const returnFocus = useRef<HTMLElement | null>(null);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        onOpenAutoFocus={() => {
          returnFocus.current = document.activeElement as HTMLElement;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          returnFocus.current?.focus();
        }}
      >
        <div className="admin-row admin-between">
          <DialogTitle className="admin-dialog-title">{title}</DialogTitle>
          <DialogClose asChild>
            <Button variant="ghost" size="icon" aria-label="Close preview">
              <X size={18} />
            </Button>
          </DialogClose>
        </div>
        <DialogDescription className="admin-muted">
          {description}
        </DialogDescription>
        <div className="admin-preview-body">{children}</div>
      </DialogContent>
    </Dialog>
  );
}
export function RecordActions({
  archived,
  onArchive,
  onPreview,
  disabled = false,
}: {
  archived: boolean;
  onArchive: () => void;
  onPreview: () => void;
  disabled?: boolean;
}) {
  return (
    <div className="admin-row admin-wrap">
      <Button variant="outline" size="sm" onClick={onPreview}>
        <Eye size={15} />
        Preview
      </Button>
      <Button variant="ghost" size="sm" disabled={disabled} onClick={onArchive}>
        {archived ? <RotateCcw size={15} /> : <Archive size={15} />}{" "}
        {archived ? "Restore draft" : "Archive"}
      </Button>
    </div>
  );
}
export function PublishControl({section,editing=false}:{section?:"staff"|"announcements";editing?:boolean}) {
  const data=useSectionControls();
  if(section&&data?.sectionMode)return <SectionPublishControl editing={editing}/>;
  return (
    <div className="admin-publish-control">
      <Button
        disabled
        title="Use the database panel on the overview after MySQL and administrator authentication are connected."
      >
        <LockKeyhole size={15} />
        Publish unavailable
      </Button>
      <span className="admin-help">
        Open Staff or Announcements and use Save & Update to update the website in one action. Legacy whole-workspace publication is not the routine section workflow.
      </span>
    </div>
  );
}
