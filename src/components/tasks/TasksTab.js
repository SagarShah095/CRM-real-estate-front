"use client";

import { useState, useMemo, useRef, useEffect } from "react";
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
import { KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import { BarChart } from "@/components/ui/Charts";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  CalendarCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Plus,
  BarChart2,
  MoreHorizontal,
  Download,
  Pencil,
  Trash2,
  Check,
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
  category: "Follow Up",
  scheduleDate: TODAY_ISO,
  scheduleTime: "11:00",
  agenda: "",
  assignedTo: "",
  status: "Pending",
  remarks: "",
};

export default function TasksTab() {
  const { toast } = useToast();
  const { tasks, leads, projects, agents, upsertItem, deleteItem } = useDemoData();

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [kpiQuick, setKpiQuick] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const [modalOpen, setModalOpen] = useState(false);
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

  const kpis = useMemo(() => {
    return {
      today: tasks.filter((t) => t.scheduleDate === TODAY_ISO).length,
      upcoming: tasks.filter((t) => t.status === "Upcoming" || t.scheduleDate > TODAY_ISO).length,
      pending: tasks.filter((t) => t.status === "Pending" || t.status === "Overdue").length,
      completed: tasks.filter((t) => t.status === "Completed").length,
    };
  }, [tasks]);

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
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (task) => {
    setEditingTask(task);
    setForm({
      leadId: task.leadId || "",
      project: task.project || "",
      title: task.title || "",
      category: task.category || "Follow Up",
      scheduleDate: task.scheduleDate || TODAY_ISO,
      scheduleTime: task.scheduleTime || "11:00",
      agenda: task.agenda || "",
      assignedTo: task.assignedTo || "",
      status: task.status || "Pending",
      remarks: task.remarks || "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = "Task title is required.";
    if (!form.leadId) errs.leadId = "Please select a lead.";
    if (!form.project) errs.project = "Please select a project.";
    if (!form.scheduleDate) errs.scheduleDate = "Schedule date is required.";
    if (!form.assignedTo) errs.assignedTo = "Assign an agent.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const leadObj = leads.find((l) => l.id === form.leadId);
    const agentObj = agents.find((a) => a.name === form.assignedTo);

    upsertItem(
      "tasks",
      {
        ...(editingTask || {}),
        ...form,
        createdDate: editingTask?.createdDate || TODAY_ISO,
        leadName: leadObj?.name || editingTask?.leadName || "Walk-in Prospect",
        mobile: leadObj?.mobile || editingTask?.mobile || "—",
        leadStage: leadObj?.stage || editingTask?.leadStage || "Fresh",
        preSalesAgent: leadObj?.preSalesAgent || "Neha Kulkarni",
        assignedBy: editingTask?.assignedBy || "Aarav Mehta",
        team: agentObj?.team || "Sales Alpha",
        entityType: editingTask?.entityType || "Lead",
      },
      "TSK"
    );
    toast.success(
      editingTask ? "Task updated in demo store." : "New task added to demo store."
    );
    setModalOpen(false);
  };

  const handleExport = () => {
    downloadCSV(
      "CRM Software-tasks.csv",
      filteredTasks.map((t) => ({
        ID: t.id,
        CreatedDate: t.createdDate,
        Lead: t.leadName,
        Mobile: t.mobile,
        Category: t.category,
        Project: t.project,
        AssignedBy: t.assignedBy,
        AssignedTo: t.assignedTo,
        PreSalesAgent: t.preSalesAgent,
        ScheduleDate: `${t.scheduleDate} ${t.scheduleTime || ""}`,
        Title: t.title,
        Status: t.status,
      }))
    );
    toast.success("Tasks exported to CSV.");
  };

  const markComplete = (task) => {
    upsertItem("tasks", { ...task, status: "Completed" }, "TSK");
    toast.success(`"${task.title}" marked Completed.`);
  };

  const columns = [
    {
      key: "createdDate",
      label: "Created Date",
      sortable: true,
      render: (r) => formatDate(r.createdDate),
    },
    {
      key: "leadName",
      label: "Lead",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.leadName}</p>
          <p className="text-[11px] text-slate-500">{r.project}</p>
        </div>
      ),
    },
    { key: "mobile", label: "Mobile" },
    {
      key: "category",
      label: "Category",
      render: (r) => <StatusBadge label={r.category} tone="sky" />,
    },
    { key: "assignedBy", label: "Assigned By" },
    { key: "assignedTo", label: "Assigned To" },
    { key: "preSalesAgent", label: "Pre-Sales Agent" },
    {
      key: "scheduleDate",
      label: "Schedule Date",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-slate-800">{formatDate(r.scheduleDate)}</p>
          <p className="text-[11px] text-slate-400">{r.scheduleTime || "—"}</p>
        </div>
      ),
    },
    {
      key: "title",
      label: "Title",
      render: (r) => (
        <span className="max-w-[200px] truncate block font-medium text-slate-800" title={r.title}>
          {r.title}
        </span>
      ),
    },
    {
      key: "status",
      label: "Status",
      render: (r) => <StatusBadge label={r.status} dot />,
    },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "Edit Task", icon: Pencil, onClick: () => openEdit(r) },
            ...(r.status !== "Completed"
              ? [{ label: "Mark Completed", icon: Check, onClick: () => markComplete(r) }]
              : []),
            {
              label: "Delete",
              icon: Trash2,
              danger: true,
              onClick: () => setDeleteTarget(r),
            },
          ]}
        />
      ),
    },
  ];

  const analysisData = useMemo(() => {
    const statuses = ["Pending", "Upcoming", "Completed", "Overdue"];
    return statuses.map((s) => ({
      label: s,
      value: tasks.filter((t) => t.status === s).length,
    }));
  }, [tasks]);

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Today's Tasks"
          value={kpis.today}
          icon={CalendarCheck}
          accent="blue"
          active={kpiQuick === "today"}
          onClick={() => setKpiQuick((v) => (v === "today" ? "" : "today"))}
        />
        <KpiCard
          label="Upcoming Tasks"
          value={kpis.upcoming}
          icon={Clock}
          accent="indigo"
          active={kpiQuick === "upcoming"}
          onClick={() => setKpiQuick((v) => (v === "upcoming" ? "" : "upcoming"))}
        />
        <KpiCard
          label="Pending Tasks"
          value={kpis.pending}
          icon={AlertCircle}
          accent="amber"
          active={kpiQuick === "pending"}
          onClick={() => setKpiQuick((v) => (v === "pending" ? "" : "pending"))}
        />
        <KpiCard
          label="Completed Tasks"
          value={kpis.completed}
          icon={CheckCircle2}
          accent="emerald"
          active={kpiQuick === "completed"}
          onClick={() => setKpiQuick((v) => (v === "completed" ? "" : "completed"))}
        />
      </div>

      {/* Filters */}
      <FilterPanel
        title="Task Filters"
        activeCount={activeFilterCount}
        onSearch={() => setFilters(draftFilters)}
        onClear={() => {
          setDraftFilters(EMPTY_FILTERS);
          setFilters(EMPTY_FILTERS);
          setKpiQuick("");
        }}
        extraActions={
          <>
            <Button variant="secondary" size="sm" onClick={() => setAnalysisOpen(true)}>
              <BarChart2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Analysis</span>
            </Button>

            <div className="relative" ref={moreRef}>
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setMoreOpen((v) => !v)}
              >
                <MoreHorizontal className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">More</span>
              </Button>
              {moreOpen && (
                <div className="absolute right-0 mt-1.5 w-48 bg-white border border-slate-200 rounded-xl shadow-lg p-1.5 z-40">
                  <button
                    type="button"
                    onClick={() => {
                      handleExport();
                      setMoreOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50 rounded-lg cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5 text-slate-400" />
                    Export Tasks CSV
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ ...EMPTY_FILTERS, status: "Overdue" });
                      setDraftFilters({ ...EMPTY_FILTERS, status: "Overdue" });
                      setMoreOpen(false);
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                  >
                    <AlertCircle className="h-3.5 w-3.5" />
                    View Overdue Only
                  </button>
                </div>
              )}
            </div>

            <Button variant="primary" size="sm" onClick={openCreate}>
              <Plus className="h-3.5 w-3.5" />
              <span>Add Task</span>
            </Button>
          </>
        }
      >
        <FormField label="Project">
          <Select
            placeholder="All Projects"
            value={draftFilters.project}
            onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))}
            options={projects.map((p) => p.name)}
          />
        </FormField>
        <FormField label="Activity Type">
          <Select
            placeholder="All Activities"
            value={draftFilters.category}
            onChange={(e) => setDraftFilters((p) => ({ ...p, category: e.target.value }))}
            options={ACTIVITY_TYPES}
          />
        </FormField>
        <FormField label="Date Range">
          <Select
            placeholder="All Dates"
            value={draftFilters.dateRange}
            onChange={(e) => setDraftFilters((p) => ({ ...p, dateRange: e.target.value }))}
            options={[
              { value: "today", label: "Today" },
              { value: "upcoming", label: "Upcoming" },
              { value: "past", label: "Past Dates" },
            ]}
          />
        </FormField>
        <FormField label="Pre-Sales Agent">
          <Select
            placeholder="All Pre-Sales"
            value={draftFilters.preSalesAgent}
            onChange={(e) => setDraftFilters((p) => ({ ...p, preSalesAgent: e.target.value }))}
            options={agents.map((a) => a.name)}
          />
        </FormField>
        <FormField label="Teams">
          <Select
            placeholder="All Teams"
            value={draftFilters.team}
            onChange={(e) => setDraftFilters((p) => ({ ...p, team: e.target.value }))}
            options={TEAMS}
          />
        </FormField>
        <FormField label="Assigned To">
          <Select
            placeholder="All Agents"
            value={draftFilters.assignedTo}
            onChange={(e) => setDraftFilters((p) => ({ ...p, assignedTo: e.target.value }))}
            options={agents.map((a) => a.name)}
          />
        </FormField>
        <FormField label="Lead Stage">
          <Select
            placeholder="All Stages"
            value={draftFilters.leadStage}
            onChange={(e) => setDraftFilters((p) => ({ ...p, leadStage: e.target.value }))}
            options={LEAD_STAGES}
          />
        </FormField>
        <FormField label="Status">
          <Select
            placeholder="All Statuses"
            value={draftFilters.status}
            onChange={(e) => setDraftFilters((p) => ({ ...p, status: e.target.value }))}
            options={["Pending", "Upcoming", "Completed", "Overdue"]}
          />
        </FormField>
        <FormField label="Assigned By">
          <Select
            placeholder="Anyone"
            value={draftFilters.assignedBy}
            onChange={(e) => setDraftFilters((p) => ({ ...p, assignedBy: e.target.value }))}
            options={["System", ...agents.map((a) => a.name)]}
          />
        </FormField>
        <FormField label="Entity Type">
          <Select
            placeholder="All Entities"
            value={draftFilters.entityType}
            onChange={(e) => setDraftFilters((p) => ({ ...p, entityType: e.target.value }))}
            options={ENTITY_TYPES}
          />
        </FormField>
      </FilterPanel>

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredTasks}
        searchPlaceholder="Search task title, lead, mobile, agent..."
        searchKeys={["title", "leadName", "mobile", "assignedTo", "project", "category"]}
      />

      {/* Add / Edit Task Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTask ? "Edit Task" : "Add New Task"}
        subtitle="Changes are saved locally in frontend demo state."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editingTask ? "Save Changes" : "Create Task"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Select Lead" required error={errors.leadId}>
            <Select
              placeholder="Choose lead"
              value={form.leadId}
              onChange={(e) => setForm((p) => ({ ...p, leadId: e.target.value }))}
              options={leads.map((l) => ({
                value: l.id,
                label: `${l.name} (${l.mobile})`,
              }))}
              error={errors.leadId}
            />
          </FormField>
          <FormField label="Project" required error={errors.project}>
            <Select
              placeholder="Choose project"
              value={form.project}
              onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))}
              options={projects.map((p) => p.name)}
              error={errors.project}
            />
          </FormField>
          <FormField
            label="Task Title"
            required
            error={errors.title}
            className="sm:col-span-2"
          >
            <Input
              placeholder="e.g. Confirm weekend site visit slot"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              error={errors.title}
            />
          </FormField>
          <FormField label="Activity Type">
            <Select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              options={ACTIVITY_TYPES}
            />
          </FormField>
          <FormField label="Status">
            <Select
              value={form.status}
              onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))}
              options={["Pending", "Upcoming", "Completed", "Overdue"]}
            />
          </FormField>
          <FormField label="Schedule Date" required error={errors.scheduleDate}>
            <Input
              type="date"
              value={form.scheduleDate}
              onChange={(e) => setForm((p) => ({ ...p, scheduleDate: e.target.value }))}
              error={errors.scheduleDate}
            />
          </FormField>
          <FormField label="Schedule Time">
            <Input
              type="time"
              value={form.scheduleTime}
              onChange={(e) => setForm((p) => ({ ...p, scheduleTime: e.target.value }))}
            />
          </FormField>
          <FormField label="Assigned Agent" required error={errors.assignedTo}>
            <Select
              placeholder="Select agent"
              value={form.assignedTo}
              onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
              options={agents.map((a) => a.name)}
              error={errors.assignedTo}
            />
          </FormField>
          <FormField label="Agenda">
            <Input
              placeholder="Short objective of the task"
              value={form.agenda}
              onChange={(e) => setForm((p) => ({ ...p, agenda: e.target.value }))}
            />
          </FormField>
          <FormField label="Remarks" className="sm:col-span-2">
            <Textarea
              rows={3}
              placeholder="Add additional notes or remarks..."
              value={form.remarks}
              onChange={(e) => setForm((p) => ({ ...p, remarks: e.target.value }))}
            />
          </FormField>
        </form>
      </Modal>

      {/* Analysis Modal */}
      <Modal
        isOpen={analysisOpen}
        onClose={() => setAnalysisOpen(false)}
        title="Tasks Status Analysis"
        subtitle="Breakdown of all tasks currently in your CRM Software workspace"
        size="md"
      >
        <div className="space-y-4">
          <BarChart data={analysisData} height={220} />
          <p className="text-xs text-slate-500 text-center">
            Total Tasks Tracked: <strong className="text-slate-900">{tasks.length}</strong>
          </p>
        </div>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("tasks", deleteTarget.id);
          toast.success("Task removed from demo list.");
          setDeleteTarget(null);
        }}
        title="Delete Task"
        message={`Are you sure you want to delete "${deleteTarget?.title || "this task"}"?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
