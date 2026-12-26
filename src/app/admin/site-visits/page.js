import { Suspense } from "react";
import TasksWorkspace from "@/components/tasks/TasksWorkspace";
import PageLoader from "@/components/common/PageLoader";

export const metadata = {
  title: "Site Visits | CRM Software",
  description: "Schedule and track real estate site visits.",
};

export default function SiteVisitsPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading Site Visits..." />}>
      <TasksWorkspace defaultTab="site-visit" />
    </Suspense>
  );
}
