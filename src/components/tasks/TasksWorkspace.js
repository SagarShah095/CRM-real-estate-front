"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { PageHeader } from "@/components/ui/Card";
import Tabs from "@/components/ui/Tabs";
import TasksTab from "./TasksTab";
import SiteVisitsTab from "./SiteVisitsTab";
import CalendarTab from "./CalendarTab";
import { CheckSquare, MapPin, CalendarDays } from "lucide-react";

export default function TasksWorkspace({ defaultTab = "tasks" }) {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { tasks, siteVisits, customEvents } = useDemoData();

  const urlTab = searchParams?.get("tab");
  const activeTab =
    urlTab === "site-visit" || urlTab === "calendar" || urlTab === "tasks"
      ? urlTab
      : defaultTab;

  const handleChange = (tab) => {
    router.replace(`/admin/tasks?tab=${tab}`, { scroll: false });
  };

  const tabs = [
    { id: "tasks", label: "Tasks", icon: CheckSquare, count: tasks.length },
    { id: "site-visit", label: "Site Visit", icon: MapPin, count: siteVisits.length },
    {
      id: "calendar",
      label: "Calendar",
      icon: CalendarDays,
      count: tasks.length + siteVisits.length + customEvents.length,
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Task Management"
        subtitle="Manage follow-up tasks, scheduled site visits, and team calendar from one workspace."
      />

      <Tabs tabs={tabs} activeTab={activeTab} onChange={handleChange} />

      {activeTab === "tasks" && <TasksTab />}
      {activeTab === "site-visit" && <SiteVisitsTab />}
      {activeTab === "calendar" && <CalendarTab />}
    </div>
  );
}
