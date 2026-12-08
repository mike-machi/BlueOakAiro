import { lazy } from "react";
const MeetingEditor = lazy(() => import("../components/MeetingEditor"));
export default function MeetingsManagerPage() {
  return <MeetingEditor />;
}
