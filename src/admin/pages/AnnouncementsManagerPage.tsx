import { lazy } from "react";
import { SectionEditorProvider } from "../data/SectionEditorProvider";
const NewsEditor = lazy(() => import("../components/NewsEditor"));
export default function AnnouncementsManagerPage() {
  return <SectionEditorProvider section="announcements"><NewsEditor /></SectionEditorProvider>;
}
