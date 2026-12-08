import { lazy } from "react";
const DashboardOverview = lazy(() => import("../components/DashboardOverview"));
export default function DashboardPage() {
  return <DashboardOverview />;
}
