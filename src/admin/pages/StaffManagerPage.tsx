import { lazy } from "react";
import { SectionEditorProvider } from "../data/SectionEditorProvider";
const StaffEditor = lazy(() => import("../components/StaffEditor"));
export default function StaffManagerPage() {
  return <SectionEditorProvider section="staff"><StaffEditor /></SectionEditorProvider>;
}
