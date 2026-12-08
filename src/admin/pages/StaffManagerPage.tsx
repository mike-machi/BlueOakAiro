import { lazy } from "react";
const StaffEditor = lazy(() => import("../components/StaffEditor"));
export default function StaffManagerPage() {
  return <StaffEditor />;
}
