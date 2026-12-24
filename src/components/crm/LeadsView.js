"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO, LEAD_STAGES, LEAD_SOURCES, TEAMS } from "@/data/mockData";
import { downloadCSV, formatDate } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  UserX,
  CalendarX,
  Repeat,
  RotateCcw,
  Flag,
  Filter,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

const STAGE_SERIES = [
  { key: "Fresh", label: "NEW LEAD", color: "#2563eb" },
  { key: "Contacted", label: "CALLBACK/FOLLOW UP", color: "#10b981" },
  { key: "Qualified", label: "FOR CP/REFERENCE", color: "#06b6d4" },
  { key: "Site Visit Scheduled", label: "SITE VISIT", color: "#8b5cf6" },
  { key: "Negotiation", label: "NEGOTIATION", color: "#ef4444" },
  { key: "Booked", label: "BOOKED", color: "#f59e0b" },
  { key: "Lost", label: "LOST", color: "#64748b" },
];

const EMPTY_FORM = {
  name: "",
  mobile: "",
  email: "",
  project: "",
  config: "2 BHK",
  budget: "",
  source: "Website",
  stage: "Fresh",
  assignedTo: "",
  team: "Sales Alpha",
  channelPartner: "Direct",
  city: "",
  leadType: "Fresh",
};

export default function LeadsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { leads, tasks, projects, agents, channelPartners, upsertItem, deleteItem } =
    useDemoData();

  const [showFilters, setShowFilters] = useState(false);
  const [stageAgent, setStageAgent] = useState("");
  const [searchQuery, setSearchQuery] = useState(() => searchParams?.get("search") || "");
  const [draftFilters, setDraftFilters] = useState({
    stage: "",
    source: "",
    project: "",
    assignedTo: "",
    leadType: searchParams?.get("type") || "",
    special: searchParams?.get("filter") || "",
    date: searchParams?.get("date") || "",
  });
  const [filters, setFilters] = useState(draftFilters);
  const [drawerOpen, setDrawerOpen] = useState(() => searchParams?.get("action") === "new");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    project: projects[0]?.name || "",
    assignedTo: agents[0]?.name || "",
  }));
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const stageScopedLeads = useMemo(
    () => (stageAgent ? leads.filter((l) => l.assignedTo === stageAgent) : leads),
    [leads, stageAgent]
  );

  const stageCounts = useMemo(() => {
    const total = stageScopedLeads.length;
    return STAGE_SERIES.map((s) => {
      const count = stageScopedLeads.filter(
        (l) => String(l.stage || "").toLowerCase() === s.key.toLowerCase()
      ).length;
      const pct = total > 0 ? ((count / total) * 100).toFixed(count === 0 ? 0 : 1) : "0";
      return { ...s, count, pct };
    });
  }, [stageScopedLeads]);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (filters.stage && l.stage !== filters.stage) return false;
      if (filters.source && l.source !== filters.source) return false;
      if (filters.project && l.project !== filters.project) return false;
      if (filters.assignedTo && l.assignedTo !== filters.assignedTo) return false;
      if (filters.leadType && l.leadType !== filters.leadType) return false;
      if (filters.special === "untouched" && !l.untouched) return false;
      if (filters.special === "unassigned" && l.assignedTo && l.assignedTo !== "Unassigned") return false;
      if (filters.date === "today" && l.createdDate !== TODAY_ISO) return false;
      return true;
    });
  }, [leads, filters]);

  const openCreate = () => {
    setEditing(null);
    setForm({ ...EMPTY_FORM, project: projects[0]?.name || "", assignedTo: agents[0]?.name || "" });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (lead) => {
    setEditing(lead);
    setForm({ ...EMPTY_FORM, ...lead });
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Lead name is required.";
    if (!form.mobile.trim()) errs.mobile = "Mobile number is required.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const res = await upsertItem(
      "leads",
      {
        ...(editing || {}),
        ...form,
        createdDate: editing?.createdDate || TODAY_ISO,
      },
      "LD"
    );
    if (res?.success === false) {
      toast.error(res.message || "Failed to save lead.");
      return;
    }
    toast.success(editing ? "Lead updated." : "Lead created.");
    setDrawerOpen(false);
  };

  const totalLeads = stageScopedLeads.length || 1;
  const donutCircum = 2 * Math.PI * 36;
  const donutSegments = stageCounts.reduce((acc, item) => {
    const prev = acc.length ? acc[acc.length - 1].end : 0;
    const dash = (item.count / totalLeads) * donutCircum;
    acc.push({ ...item, offset: prev, dash, end: prev + dash });
    return acc;
  }, []);

  const actionableCards = [
    {
      label: "Untouched Leads",
      value: leads.filter((l) => l.untouched).length,
      sub: "Leads claimed but not contacted",
      icon: UserX,
      tone: "bg-blue-50 text-blue-600",
      onClick: () => setFilters({ ...filters, special: "untouched", leadType: "" }),
    },
    {
      label: "No Followups Leads",
      value: leads.filter((l) => !l.lastFollowUp || l.lastFollowUp === "—").length,
      sub: "Contacted but no future followups",
      icon: CalendarX,
      tone: "bg-emerald-50 text-emerald-600",
      onClick: () => setFilters({ ...filters, special: "", stage: "Contacted" }),
    },
    {
      label: "Returning Leads",
      value: leads.filter((l) => l.leadType === "Returning").length,
      sub: "Leads returning again",
      icon: Repeat,
      tone: "bg-indigo-50 text-indigo-600",
      onClick: () => setFilters({ ...filters, leadType: "Returning", special: "" }),
    },
    {
      label: "Returning No Followup",
      value: leads.filter((l) => l.leadType === "Returning" && l.untouched).length,
      sub: "Returned leads with no followups",
      icon: RotateCcw,
      tone: "bg-amber-50 text-amber-600",
      onClick: () => setFilters({ ...filters, leadType: "Returning", special: "untouched" }),
    },
    {
      label: "Overdue Task Leads",
      value: tasks.filter((t) => t.status === "Overdue").length,
      sub: "Leads with overdue followups",
      icon: Flag,
      tone: "bg-rose-50 text-rose-600",
      onClick: () => router.push("/admin/tasks"),
    },
  ];

  const columns = [
    {
      key: "id",
      label: "Lead ID",
      sortable: true,
      render: (r) => <span className="font-mono text-xs text-slate-600">{String(r.id).slice(0, 8)}</span>,
    },
    { key: "createdDate", label: "Date", sortable: true, render: (r) => formatDate(r.createdDate) },
    { key: "lastFollowUp", label: "Assigned Date", render: (r) => formatDate(r.lastFollowUp) },
    { key: "leadType", label: "Status", render: (r) => <StatusBadge label={r.leadType === "Returning" ? "Returned" : "New"} tone={r.leadType === "Returning" ? "rose" : "blue"} /> },
    {
      key: "name",
      label: "Name",
      sortable: true,
      render: (r) => (
        <Link
          href={`/admin/crm/leads/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="text-blue-600 hover:underline font-medium"
        >
          {r.name}
        </Link>
      ),
    },
    { key: "mobile", label: "Primary No" },
    { key: "stage", label: "Lead Stage", render: (r) => <span className="font-medium text-slate-800">{r.stage}</span> },
    { key: "project", label: "Project" },
    { key: "source", label: "Source" },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "View Details", icon: Eye, onClick: () => router.push(`/admin/crm/leads/${r.id}`) },
            { label: "Edit Lead", icon: Pencil, onClick: () => openEdit(r) },
            { label: "Delete Lead", icon: Trash2, danger: true, onClick: () => setDeleteTarget(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* Top Card: Lead Stage Analysis (Exact Screenshot #7 Layout!) */}
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <h2 className="text-[13px] font-bold text-slate-900">Lead Stage Analysis</h2>
          <div className="flex items-center gap-2 flex-wrap">
            <Select
              placeholder="Active Lead"
              value={filters.stage}
              onChange={(e) => setFilters((p) => ({ ...p, stage: e.target.value }))}
              options={LEAD_STAGES}
              className="w-40 !py-1.5"
            />
            <Select
              placeholder="Select Sales Agent"
              value={stageAgent}
              onChange={(e) => setStageAgent(e.target.value)}
              options={agents.map((a) => a.name)}
              className="w-44 !py-1.5"
            />
          </div>
        </div>

        <div className="p-4 flex flex-col lg:flex-row lg:items-center gap-6">
          {/* Donut Chart Left */}
          <div className="shrink-0 mx-auto lg:mx-4">
            <svg viewBox="0 0 100 100" className="w-28 h-28 -rotate-90">
              <circle cx="50" cy="50" r="36" fill="none" stroke="#e2e8f0" strokeWidth="14" />
              {donutSegments.map((seg) =>
                seg.count > 0 ? (
                  <circle
                    key={seg.key}
                    cx="50"
                    cy="50"
                    r="36"
                    fill="none"
                    stroke={seg.color}
                    strokeWidth="14"
                    strokeDasharray={`${seg.dash} ${donutCircum}`}
                    strokeDashoffset={-seg.offset}
                  />
                ) : null
              )}
            </svg>
          </div>

          {/* Total + Vertical-Divided Inline Stage Counts */}
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <p className="text-2xl font-bold text-slate-900 leading-none">
                {stageScopedLeads.length}
              </p>
              <p className="text-xs text-slate-500 mt-1">Total</p>
            </div>

            <div className="flex flex-wrap items-stretch gap-y-3">
              {stageCounts.map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setFilters((p) => ({ ...p, stage: p.stage === s.key ? "" : s.key }))}
                  className="text-left pr-5 mr-4 border-l-2 pl-3 hover:bg-slate-50 rounded-r py-0.5 cursor-pointer transition-colors"
                  style={{ borderColor: s.color }}
                >
                  <p className="text-sm font-bold text-slate-900 leading-tight">{s.count}</p>
                  <p className="text-[10px] font-semibold text-slate-500 tracking-wide whitespace-nowrap">
                    {s.label}
                  </p>
                  <p className="text-[11px] text-slate-400">{s.pct}%</p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 5 Actionable KPI Cards Row (Exact Screenshot #7 Layout!) */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3">
        {actionableCards.map((c) => {
          const Icon = c.icon;
          return (
            <button
              key={c.label}
              type="button"
              onClick={c.onClick}
              className="text-left bg-white rounded-xl border border-slate-200/90 hover:border-blue-300 shadow-2xs p-3.5 flex items-center justify-between gap-2.5 cursor-pointer transition-all"
            >
              <div className="min-w-0">
                <p className="text-[11px] font-medium text-slate-600 truncate">{c.label}</p>
                <p className="text-xl font-bold text-slate-900 leading-tight mt-1">{c.value}</p>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate">{c.sub}</p>
              </div>
              <div className={`h-9 w-9 rounded-lg flex items-center justify-center shrink-0 ${c.tone}`}>
                <Icon className="h-[18px] w-[18px]" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Expandable Filter Panel */}
      {showFilters && (
        <FilterPanel
          title="Lead Filters"
          defaultExpanded
          collapsible={false}
          onSearch={() => setFilters(draftFilters)}
          onClear={() => {
            const empty = { stage: "", source: "", project: "", assignedTo: "", leadType: "", special: "", date: "" };
            setDraftFilters(empty);
            setFilters(empty);
          }}
        >
          <FormField label="Stage"><Select placeholder="All Stages" value={draftFilters.stage} onChange={(e) => setDraftFilters((p) => ({ ...p, stage: e.target.value }))} options={LEAD_STAGES} /></FormField>
          <FormField label="Source"><Select placeholder="All Sources" value={draftFilters.source} onChange={(e) => setDraftFilters((p) => ({ ...p, source: e.target.value }))} options={LEAD_SOURCES} /></FormField>
          <FormField label="Project"><Select placeholder="All Projects" value={draftFilters.project} onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Assigned Agent"><Select placeholder="All Agents" value={draftFilters.assignedTo} onChange={(e) => setDraftFilters((p) => ({ ...p, assignedTo: e.target.value }))} options={["Unassigned", ...agents.map((a) => a.name)]} /></FormField>
        </FilterPanel>
      )}

      {/* Dense Leads Table Card */}
      <DataTable
        title="Leads"
        subtitle="Manage and track your leads in one place."
        columns={columns}
        data={filteredLeads}
        searchValue={searchQuery}
        onSearchChange={setSearchQuery}
        onRowClick={(r) => router.push(`/admin/crm/leads/${r.id}`)}
        headerActions={
          <>
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadCSV("crm-software-leads.csv", filteredLeads);
                toast.success("Leads exported.");
              }}
            >
              Export
            </Button>
            <button
              type="button"
              onClick={() => setShowFilters((v) => !v)}
              className={`h-8 w-8 rounded-lg border flex items-center justify-center cursor-pointer ${
                showFilters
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

      {/* Right Slide-Over Add/Edit Lead Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Lead" : "Add New Lead"}
        placement="top-right"
        size="lg"
        footer={
          <>
            <Button variant="primary" size="sm" onClick={handleSave}>
              {editing ? "Save Changes" : "Submit"}
            </Button>
            <Button variant="secondary" size="sm" onClick={() => setDrawerOpen(false)}>
              Cancel
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" required error={errors.name}>
            <Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} error={errors.name} />
          </FormField>
          <FormField label="Mobile Number" required error={errors.mobile}>
            <Input value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} error={errors.mobile} />
          </FormField>
          <FormField label="Email"><Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></FormField>
          <FormField label="City"><Input value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} /></FormField>
          <FormField label="Project Interest"><Select placeholder="Select project" value={form.project} onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Configuration"><Select value={form.config} onChange={(e) => setForm((p) => ({ ...p, config: e.target.value }))} options={["1 BHK", "2 BHK", "3 BHK", "4 BHK", "Office Suite"]} /></FormField>
          <FormField label="Budget"><Input value={form.budget} onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))} /></FormField>
          <FormField label="Source"><Select value={form.source} onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))} options={LEAD_SOURCES} /></FormField>
          <FormField label="Lead Stage"><Select value={form.stage} onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))} options={LEAD_STAGES} /></FormField>
          <FormField label="Assigned Agent"><Select value={form.assignedTo} onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))} options={["Unassigned", ...agents.map((a) => a.name)]} /></FormField>
          <FormField label="Team"><Select value={form.team} onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))} options={TEAMS} /></FormField>
          <FormField label="Channel Partner"><Select value={form.channelPartner} onChange={(e) => setForm((p) => ({ ...p, channelPartner: e.target.value }))} options={["Direct", ...channelPartners.map((c) => c.name)]} /></FormField>
        </form>
      </Drawer>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("leads", deleteTarget.id);
          toast.success("Lead deleted.");
          setDeleteTarget(null);
        }}
        title="Delete Lead"
        message={`Delete "${deleteTarget?.name || "this lead"}"?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
