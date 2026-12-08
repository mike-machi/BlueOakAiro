import { lazy } from "react";
const NewsEditor = lazy(() => import("../components/NewsEditor"));
export default function AnnouncementsManagerPage() {
  return <NewsEditor />;
}
