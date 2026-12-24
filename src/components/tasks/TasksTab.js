"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import {
  TODAY_ISO,
  TEAMS,
  ACTIVITY_TYPES,
  LEAD_STAGES,
  ENTITY_TYPES,
} from "@/data/mockData";
import { downloadCSV, formatDate } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import { BarChart } from "@/components/ui/Charts";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  ListTodo,
  CalendarClock,
  Hourglass,
  Check,
  Filter,
  ChevronDown,
  Pencil,
  Trash2,
} from "lucide-react";

const EMPTY_FILTERS = {
  project: "",
  category: "",
  dateRange: "",
  preSalesAgent: "",
  team: "",
  assignedTo: "",
  leadStage: "",
  status: "",
  assignedBy: "",
  entityType: "",
};

const EMPTY_FORM = {
  leadId: "",
  project: "",
  title: "",
  category: "Call",
  scheduleDate: TODAY_ISO,
  scheduleTime: "11:00",
  remindMe: true,
  isCompleted: false,
  reminderTime: "15 Minute",
  assignedTo: "",
  status: "Pending",
  remarks: "",
};

function TaskKpiBox({ label, value, icon: Icon, iconTone, active, onClick }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-left bg-white rounded-xl border px-4 py-3.5 flex items-center justify-between gap-3 transition-all cursor-pointer ${
        active
          ? "border-blue-500 ring-2 ring-blue-500/15 shadow-sm"
          : "border-slate-200/90 hover:border-blue-300 shadow-2xs"
      }`}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-medium text-slate-500 truncate">{label}</p>
        <p className="text-2xl font-bold text-slate-900 leading-none mt-1.5">{value}</p>
      </div>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${iconTone}`}>
        <Icon className="h-[18px] w-[18px]" />
      </div>
    </button>
  );
}

export default function TasksTab() {
  const { toast } = useToast();
  const { tasks, leads, projects, agents, upsertItem, deleteItem } = useDemoData();

  const [showFilters, setShowFilters] = useState(false);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [kpiQuick, setKpiQuick] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [analysisOpen, setAnalysisOpen] = useState(false);

  useEffect(() => {
    if (!moreOpen) return;
    const h = (e) => {
      if (moreRef.current && !moreRef.current.contains(e.target)) setMoreOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [moreOpen]);

  const kpis = useMemo(
    () => ({
      today: tasks.filter((t) => t.scheduleDate === TODAY_ISO).length,
      upcoming: tasks.filter((t) => t.status === "Upcoming" || t.scheduleDate > TODAY_ISO).length,
      pending: tasks.filter((t) => t.status === "Pending" || t.status === "Overdue").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    }),
    [tasks]
  );

  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      if (kpiQuick === "today" && t.scheduleDate !== TODAY_ISO) return false;
      if (kpiQuick === "upcoming" && !(t.status === "Upcoming" || t.scheduleDate > TODAY_ISO)) return false;
      if (kpiQuick === "pending" && !(t.status === "Pending" || t.status === "Overdue")) return false;
      if (kpiQuick === "completed" && t.status !== "Completed") return false;
      if (filters.project && t.project !== filters.project) return false;
      if (filters.category && t.category !== filters.category) return false;
      if (filters.preSalesAgent && t.preSalesAgent !== filters.preSalesAgent) return false;
      if (filters.team && t.team !== filters.team) return false;
      if (filters.assignedTo && t.assignedTo !== filters.assignedTo) return false;
      if (filters.leadStage && t.leadStage !== filters.leadStage) return false;
      if (filters.status && t.status !== filters.status) return false;
      if (filters.assignedBy && t.assignedBy !== filters.assignedBy) return false;
      if (filters.entityType && t.entityType !== filters.entityType) return false;
      if (filters.dateRange === "today" && t.scheduleDate !== TODAY_ISO) return false;
      if (filters.dateRange === "upcoming" && t.scheduleDate <= TODAY_ISO) return false;
      if (filters.dateRange === "past" && t.scheduleDate >= TODAY_ISO) return false;
      return true;
    });
  }, [tasks, filters, kpiQuick]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const openCreate = () => {
    setEditingTask(null);
    setForm({
      ...EMPTY_FORM,
      leadId: leads[0]?.id || "",
      project: projects[0]?.name || "",
      assignedTo: agents[0]?.name || "",
      title: `Call at ${TODAY_ISO}, 11:00 AM`,
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      leadId: task.leadId || "",
      project: task.project || "",
      title: task.title || "",
      category: task.category || "Call",
      scheduleDate: task.scheduleDate || TODAY_ISO,
      scheduleTime: task.scheduleTime || "11:00",
      remindMe: true,
      isCompleted: task.status === "Completed",
      reminderTime: "15 Minute",
      assignedTo: task.assignedTo || "",
      status: task.status || "Pending",
      remarks: task.remarks || "",
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = "Task title is required.";
    if (!form.scheduleDate) errs.scheduleDate = "Due date is required.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const leadObj = leads.find((l) => l.id === form.leadId);
    const finalStatus = form.isCompleted ? "Completed" : form.status || "Pending";

    const res = await upsertItem(
      "tasks",
      {
        ...(editingTask || {}),
        ...form,
        status: finalStatus,
        createdDate: editingTask?.createdDate || TODAY_ISO,
        leadName: leadObj?.name || editingTask?.leadName || "—",
        mobile: leadObj?.mobile || editingTask?.mobile || "—",
        leadStage: leadObj?.stage || editingTask?.leadStage || "Fresh",
        preSalesAgent: leadObj?.preSalesAgent || "—",
        assignedBy: editingTask?.assignedBy || "Admin",
        entityType: editingTask?.entityType || "LEAD",
      },
      "TSK"
    );

    if (res?.success === false) {
      toast.error(res.message || "Failed to save task.");
      return;
    }
    toast.success(editingTask ? "Task updated." : "Task created.");
    setDrawerOpen(false);
  };

  const handleExport = () => {
    downloadCSV("crm-software-tasks.csv", filteredTasks);
    toast.success("Tasks exported to CSV.");
  };

  const columns = [
    { key: "createdDate", label: "Created Date", sortable: true, render: (r) => formatDate(r.createdDate) },
    {
      key: "leadName",
      label: "Lead",
      sortable: true,
      render: (r) =>
        r.leadId ? (
          <Link
            href={`/admin/crm/leads/${r.leadId}`}
            onClick={(e) => e.stopPropagation()}
            className="text-blue-600 hover:underline font-medium"
          >
            {r.leadName}
          </Link>
        ) : (
          <span className="font-medium text-slate-900">{r.leadName}</span>
        ),
    },
    { key: "mobile", label: "Mobile" },
    { key: "category", label: "Category", render: (r) => <StatusBadge label={String(r.entityType || "LEAD").toUpperCase()} tone="blue" /> },
    { key: "assignedBy", label: "Assigned By" },
    { key: "assignedTo", label: "Assigned To", render: (r) => <span className="font-semibold text-slate-900">{r.assignedTo}</span> },
    { key: "preSalesAgent", label: "Pre Sales Agent" },
    { key: "scheduleDate", label: "Schedule Date", sortable: true, render: (r) => `${formatDate(r.scheduleDate)}${r.scheduleTime && r.scheduleTime !== "—" ? `, ${r.scheduleTime}` : ""}` },
    { key: "title", label: "Title", render: (r) => <span className="max-w-[200px] truncate block" title={r.title}>{r.title}</span> },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "Edit Task", icon: Pencil, onClick: () => openEdit(r) },
            ...(r.status !== "Completed"
              ? [{ label: "Mark Completed", icon: Check, onClick: () => upsertItem("tasks", { ...r, status: "Completed" }, "TSK") }]
              : []),
            { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleteTarget(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* 4 KPI Boxes (Exact Screenshot #2) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <TaskKpiBox label="Today's Task" value={kpis.today} icon={ListTodo} iconTone="bg-blue-50 text-blue-600" active={kpiQuick === "today"} onClick={() => setKpiQuick((v) => (v === "today" ? "" : "today"))} />
        <TaskKpiBox label="Upcoming Task" value={kpis.upcoming} icon={CalendarClock} iconTone="bg-emerald-50 text-emerald-600" active={kpiQuick === "upcoming"} onClick={() => setKpiQuick((v) => (v === "upcoming" ? "" : "upcoming"))} />
        <TaskKpiBox label="Pending Task" value={kpis.pending} icon={Hourglass} iconTone="bg-indigo-50 text-indigo-600" active={kpiQuick === "pending"} onClick={() => setKpiQuick((v) => (v === "pending" ? "" : "pending"))} />
        <TaskKpiBox label="Completed Task" value={kpis.completed} icon={Check} iconTone="bg-amber-50 text-amber-600" active={kpiQuick === "completed"} onClick={() => setKpiQuick((v) => (v === "completed" ? "" : "completed"))} />
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <FilterPanel
          title="Task Filters"
          defaultExpanded
          collapsible={false}
          activeCount={activeFilterCount}
          onSearch={() => setFilters(draftFilters)}
          onClear={() => {
            setDraftFilters(EMPTY_FILTERS);
            setFilters(EMPTY_FILTERS);
            setKpiQuick("");
          }}
        >
          <FormField label="Project"><Select placeholder="All Projects" value={draftFilters.project} onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Activity Type"><Select placeholder="All Activities" value={draftFilters.category} onChange={(e) => setDraftFilters((p) => ({ ...p, category: e.target.value }))} options={ACTIVITY_TYPES} /></FormField>
          <FormField label="Date Range"><Select placeholder="All Dates" value={draftFilters.dateRange} onChange={(e) => setDraftFilters((p) => ({ ...p, dateRange: e.target.value }))} options={[{ value: "today", label: "Today" }, { value: "upcoming", label: "Upcoming" }, { value: "past", label: "Past" }]} /></FormField>
          <FormField label="Pre-Sales Agent"><Select placeholder="All Pre-Sales" value={draftFilters.preSalesAgent} onChange={(e) => setDraftFilters((p) => ({ ...p, preSalesAgent: e.target.value }))} options={agents.map((a) => a.name)} /></FormField>
          <FormField label="Teams"><Select placeholder="All Teams" value={draftFilters.team} onChange={(e) => setDraftFilters((p) => ({ ...p, team: e.target.value }))} options={TEAMS} /></FormField>
          <FormField label="Assigned To"><Select placeholder="All Agents" value={draftFilters.assignedTo} onChange={(e) => setDraftFilters((p) => ({ ...p, assignedTo: e.target.value }))} options={agents.map((a) => a.name)} /></FormField>
          <FormField label="Lead Stage"><Select placeholder="All Stages" value={draftFilters.leadStage} onChange={(e) => setDraftFilters((p) => ({ ...p, leadStage: e.target.value }))} options={LEAD_STAGES} /></FormField>
          <FormField label="Status"><Select placeholder="All Statuses" value={draftFilters.status} onChange={(e) => setDraftFilters((p) => ({ ...p, status: e.target.value }))} options={["Pending", "Upcoming", "Completed", "Overdue"]} /></FormField>
          <FormField label="Assigned By"><Select placeholder="Anyone" value={draftFilters.assignedBy} onChange={(e) => setDraftFilters((p) => ({ ...p, assignedBy: e.target.value }))} options={agents.map((a) => a.name)} /></FormField>
          <FormField label="Entity Type"><Select placeholder="All Entities" value={draftFilters.entityType} onChange={(e) => setDraftFilters((p) => ({ ...p, entityType: e.target.value }))} options={ENTITY_TYPES} /></FormField>
        </FilterPanel>
      )}

      {/* Dense Tasks Table Card */}
      <DataTable
        title="Tasks"
        subtitle="Plan and manage your tasks in one place."
        columns={columns}
        data={filteredTasks}
        headerActions={
          <>
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add Task
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setAnalysisOpen(true)}>
              Analysis
            </Button>
            <div className="relative inline-flex" ref={moreRef}>
              <div className="inline-flex rounded-lg border border-slate-200 overflow-hidden bg-white">
                <button
                  type="button"
                  onClick={handleExport}
                  className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Export
                </button>
                <button
                  type="button"
                  onClick={() => setMoreOpen((v) => !v)}
                  className="px-1.5 border-l border-slate-200 hover:bg-slate-50 text-slate-500 cursor-pointer"
                  aria-label="More actions"
                >
                  <ChevronDown className="h-3.5 w-3.5" />
                </button>
              </div>
              {moreOpen && (
                <div className="absolute right-0 top-full mt-1 w-44 bg-white border border-slate-200 rounded-lg shadow-xl p-1 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ ...EMPTY_FILTERS, status: "Overdue" });
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-md cursor-pointer"
                  >
                    Show Overdue Only
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer transition-colors ${
                showFilters || activeFilterCount > 0
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
              }`}
              title="Toggle filters"
            >
              <Filter className="h-3.5 w-3.5" />
            </button>
          </>
        }
      />

      {/* Right Slide-Over Drawer: "Create Your Task" (Exact Screenshot #3!) */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editingTask ? "Edit Your Task" : "Create Your Task"}
        placement="top-right"
        size="lg"
        footer={
          <>
            <Button variant="primary" size="sm" onClick={handleSave}>
              Submit
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Select Activity Type">
              <Select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                options={ACTIVITY_TYPES}
              />
            </FormField>
            <FormField label="Select Sales Agent">
              <Select
                placeholder="Search & Select Agent"
                value={form.assignedTo}
                onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
                options={agents.map((a) => a.name)}
              />
            </FormField>
          </div>

          <FormField label="Select Lead">
            <Select
              placeholder="Search & Select Lead"
              value={form.leadId}
              onChange={(e) => setForm((p) => ({ ...p, leadId: e.target.value }))}
              options={leads.map((l) => ({ value: l.id, label: `${l.name} (${l.mobile})` }))}
            />
          </FormField>

          <FormField label="Title" required error={errors.title}>
            <Input
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              placeholder="Call at..."
              error={errors.title}
            />
          </FormField>

          <FormField label="Remark">
            <Textarea
              rows={3}
              placeholder="Enter Remark"
              value={form.remarks}
              onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
            />
          </FormField>

          {/* Toggle Switches Matching Screenshot #3 */}
          <div className="grid grid-cols-2 gap-4 py-1">
            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <span className="text-xs font-semibold text-slate-700">Remind me?</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, remindMe: !p.remindMe }))}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  form.remindMe ? "bg-blue-600" : "bg-slate-200"
                }`}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    form.remindMe ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </label>

            <label className="inline-flex items-center gap-3 cursor-pointer select-none">
              <span className="text-xs font-semibold text-slate-700">Completed?</span>
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, isCompleted: !p.isCompleted }))}
                className={`w-10 h-5 rounded-full p-0.5 transition-colors cursor-pointer ${
                  form.isCompleted ? "bg-blue-600" : "bg-slate-200"
                }`}
              >
                <span
                  className={`block h-4 w-4 rounded-full bg-white shadow transition-transform ${
                    form.isCompleted ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Select Due Date" required error={errors.scheduleDate}>
              <div className="flex gap-2">
                <Input
                  type="date"
                  value={form.scheduleDate}
                  onChange={(e) => setForm((p) => ({ ...p, scheduleDate: e.target.value }))}
                  error={errors.scheduleDate}
                />
                <Input
                  type="time"
                  value={form.scheduleTime}
                  onChange={(e) => setForm((p) => ({ ...p, scheduleTime: e.target.value }))}
                  className="w-32"
                />
              </div>
            </FormField>

            <FormField label="Reminder">
              <Select
                value={form.reminderTime}
                onChange={(e) => setForm((p) => ({ ...p, reminderTime: e.target.value }))}
                options={["5 Minute", "15 Minute", "30 Minute", "1 Hour", "1 Day"]}
              />
            </FormField>
          </div>
        </form>
      </Drawer>

      <Modal
        isOpen={analysisOpen}
        onClose={() => setAnalysisOpen(false)}
        title="Tasks Status Analysis"
        size="md"
      >
        <BarChart
          data={["Pending", "Upcoming", "Completed", "Overdue"].map((s) => ({
            label: s,
            value: tasks.filter((t) => t.status === s).length,
          }))}
          height={220}
        />
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("tasks", deleteTarget.id);
          toast.success("Task deleted.");
          setDeleteTarget(null);
        }}
        title="Delete Task"
        message={`Delete "${deleteTarget?.title || "this task"}"?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
