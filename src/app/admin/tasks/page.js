import { Suspense } from "react";
import TasksWorkspace from "@/components/tasks/TasksWorkspace";
import PageLoader from "@/components/common/PageLoader";

export const metadata = {
  title: "Tasks, Site Visits & Calendar | CRM Software",
  description: "Manage sales tasks, site visits, and team calendar schedules.",
};

export default function AdminTasksPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading Task Workspace..." />}>
      <TasksWorkspace defaultTab="tasks" />
    </Suspense>
  );
}
