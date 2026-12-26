import { Suspense } from "react";
import TasksWorkspace from "@/components/tasks/TasksWorkspace";
import PageLoader from "@/components/common/PageLoader";

export const metadata = {
  title: "Calendar | CRM Software",
  description: "Interactive month, week, and day calendar for tasks and site visits.",
};

export default function CalendarPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading Calendar..." />}>
      <TasksWorkspace defaultTab="calendar" />
    </Suspense>
  );
}
