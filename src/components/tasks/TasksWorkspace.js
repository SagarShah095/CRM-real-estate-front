"use client";

import { useSearchParams, useRouter } from "next/navigation";
import TasksTab from "./TasksTab";
import SiteVisitsTab from "./SiteVisitsTab";
import CalendarTab from "./CalendarTab";

export default function TasksWorkspace({ defaultTab = "tasks" }) {
  const searchParams = useSearchParams();
  const router = useRouter();

  const urlTab = searchParams?.get("tab");
  const activeTab =
    urlTab === "site-visit" || urlTab === "calendar" || urlTab === "tasks"
      ? urlTab
      : defaultTab;

  const handleChange = (tab) => {
    router.replace(`/admin/tasks?tab=${tab}`, { scroll: false });
  };

  const tabs = [
    { id: "tasks", label: "Tasks" },
    { id: "site-visit", label: "Site Visit" },
    { id: "calendar", label: "Calendar" },
  ];

  return (
    <div className="space-y-4">
      {/* Compact Blue Pill Tabs (Exact Screenshots #2, #4, #5) */}
      <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white p-0.5 shadow-2xs">
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => handleChange(t.id)}
              className={`px-4 py-1.5 rounded-md text-xs font-semibold transition-all cursor-pointer ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:text-slate-900 hover:bg-slate-50"
              }`}
            >
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === "tasks" && <TasksTab />}
      {activeTab === "site-visit" && <SiteVisitsTab />}
      {activeTab === "calendar" && <CalendarTab />}
    </div>
  );
}
