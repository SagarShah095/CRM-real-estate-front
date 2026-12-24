"use client";

import { useState, useMemo, useRef, useEffect } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import {
  TODAY_ISO,
  TEAMS,
  LEAD_STAGES,
  LEAD_SOURCES,
  SITE_VISIT_TYPES,
  VISIT_FREQUENCIES,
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
  MapPin,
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
  leadStage: "",
  source: "",
  preSalesAgent: "",
  team: "",
  assignedTo: "",
  channelPartner: "",
  sourcingManager: "",
  status: "",
  siteVisitStatus: "",
  siteVisitType: "",
  entityType: "",
  assignedBy: "",
  visitFrequency: "",
  cpPresent: "",
  dateRange: "",
};

const EMPTY_FORM = {
  leadId: "",
  project: "",
  category: "Residential",
  visitFrequency: "First Time",
  siteVisitType: "First Visit",
  scheduleDate: TODAY_ISO,
  scheduleTime: "11:00",
  title: "",
  remark: "",
  assignedTo: "",
  channelPartner: "Direct",
  cpPresent: "No",
  siteVisitStatus: "Scheduled",
  status: "Upcoming",
};

function VisitKpiBox({ label, value, icon: Icon, iconTone, active, onClick }) {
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

export default function SiteVisitsTab() {
  const { toast } = useToast();
  const {
    siteVisits,
    leads,
    projects,
    agents,
    channelPartners,
    upsertItem,
    deleteItem,
  } = useDemoData();

  const [showFilters, setShowFilters] = useState(false);
  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [kpiQuick, setKpiQuick] = useState("");
  const [moreOpen, setMoreOpen] = useState(false);
  const moreRef = useRef(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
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
      today: siteVisits.filter((v) => v.scheduleDate === TODAY_ISO).length,
      upcoming: siteVisits.filter(
        (v) => v.status === "Upcoming" || v.scheduleDate > TODAY_ISO
      ).length,
      pending: siteVisits.filter((v) => v.status === "Pending").length,
      completed: siteVisits.filter(
        (v) => v.status === "Completed" || v.siteVisitStatus === "Completed"
      ).length,
    }),
    [siteVisits]
  );

  const filteredVisits = useMemo(() => {
    return siteVisits.filter((v) => {
      if (kpiQuick === "today" && v.scheduleDate !== TODAY_ISO) return false;
      if (
        kpiQuick === "upcoming" &&
        !(v.status === "Upcoming" || v.scheduleDate > TODAY_ISO)
      )
        return false;
      if (kpiQuick === "pending" && v.status !== "Pending") return false;
      if (
        kpiQuick === "completed" &&
        !(v.status === "Completed" || v.siteVisitStatus === "Completed")
      )
        return false;

      if (filters.project && v.project !== filters.project) return false;
      if (filters.leadStage && v.leadStage !== filters.leadStage) return false;
      if (filters.source && v.source !== filters.source) return false;
      if (filters.preSalesAgent && v.preSalesAgent !== filters.preSalesAgent)
        return false;
      if (filters.team && v.team !== filters.team) return false;
      if (filters.assignedTo && v.assignedTo !== filters.assignedTo) return false;
      if (filters.channelPartner && v.channelPartner !== filters.channelPartner)
        return false;
      if (
        filters.sourcingManager &&
        v.sourcingManager !== filters.sourcingManager
      )
        return false;
      if (filters.status && v.status !== filters.status) return false;
      if (
        filters.siteVisitStatus &&
        v.siteVisitStatus !== filters.siteVisitStatus
      )
        return false;
      if (filters.siteVisitType && v.siteVisitType !== filters.siteVisitType)
        return false;
      if (filters.entityType && v.entityType !== filters.entityType) return false;
      if (filters.assignedBy && v.assignedBy !== filters.assignedBy) return false;
      if (filters.visitFrequency && v.visitFrequency !== filters.visitFrequency)
        return false;
      if (filters.cpPresent && v.cpPresent !== filters.cpPresent) return false;
      if (filters.dateRange === "today" && v.scheduleDate !== TODAY_ISO)
        return false;
      if (filters.dateRange === "upcoming" && v.scheduleDate <= TODAY_ISO)
        return false;
      if (filters.dateRange === "past" && v.scheduleDate >= TODAY_ISO)
        return false;

      return true;
    });
  }, [siteVisits, filters, kpiQuick]);

  const activeFilterCount = Object.values(filters).filter(Boolean).length;

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      leadId: leads[0]?.id || "",
      project: projects[0]?.name || "",
      assignedTo: agents[0]?.name || "",
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (visit) => {
    setEditing(visit);
    setForm({
      leadId: visit.leadId || "",
      project: visit.project || "",
      category: visit.category || "Residential",
      visitFrequency: visit.visitFrequency || "First Time",
      siteVisitType: visit.siteVisitType || "First Visit",
      scheduleDate: visit.scheduleDate || TODAY_ISO,
      scheduleTime: visit.scheduleTime || "11:00",
      title: visit.title || "",
      remark: visit.remark || "",
      assignedTo: visit.assignedTo || "",
      channelPartner: visit.channelPartner || "Direct",
      cpPresent: visit.cpPresent || "No",
      siteVisitStatus: visit.siteVisitStatus || "Scheduled",
      status: visit.status || "Upcoming",
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = "Visit title is required.";
    if (!form.leadId) errs.leadId = "Select a lead.";
    if (!form.project) errs.project = "Select a project.";
    if (!form.scheduleDate) errs.scheduleDate = "Select visit date.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const leadObj = leads.find((l) => l.id === form.leadId);
    const agentObj = agents.find((a) => a.name === form.assignedTo);

    const res = await upsertItem(
      "siteVisits",
      {
        ...(editing || {}),
        ...form,
        createdDate: editing?.createdDate || TODAY_ISO,
        leadName: leadObj?.name || editing?.leadName || "Prospect",
        mobile: leadObj?.mobile || editing?.mobile || "—",
        source: leadObj?.source || editing?.source || "Walk-In",
        leadStage: leadObj?.stage || editing?.leadStage || "Site Visit Scheduled",
        preSalesAgent: leadObj?.preSalesAgent || "—",
        assignedBy: editing?.assignedBy || "Admin",
        sourcingManager: editing?.sourcingManager || "—",
        team: agentObj?.team || editing?.team || "—",
        entityType: editing?.entityType || "LEAD",
      },
      "SV"
    );
    if (res?.success === false) {
      toast.error(res.message || "Failed to save site visit.");
      return;
    }
    toast.success(editing ? "Site visit updated." : "Site visit scheduled.");
    setDrawerOpen(false);
  };

  const handleExport = () => {
    downloadCSV("crm-software-site-visits.csv", filteredVisits);
    toast.success("Site visits exported to CSV.");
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
    {
      key: "category",
      label: "Category",
      render: (r) => (
        <StatusBadge
          label={String(r.entityType || r.category || "LEAD").toUpperCase()}
          tone="blue"
        />
      ),
    },
    { key: "visitFrequency", label: "Visit Frequency" },
    { key: "project", label: "Project" },
    {
      key: "scheduleDate",
      label: "Schedule Date",
      sortable: true,
      render: (r) =>
        `${formatDate(r.scheduleDate)}${
          r.scheduleTime && r.scheduleTime !== "—" ? `, ${r.scheduleTime}` : ""
        }`,
    },
    {
      key: "title",
      label: "Title",
      render: (r) => (
        <span className="max-w-[180px] truncate block font-medium" title={r.title}>
          {r.title}
        </span>
      ),
    },
    {
      key: "remark",
      label: "Remark",
      render: (r) => (
        <span className="max-w-[180px] truncate block text-slate-500" title={r.remark}>
          {r.remark || "—"}
        </span>
      ),
    },
    { key: "assignedBy", label: "Assigned By" },
    {
      key: "assignedTo",
      label: "Assigned To",
      render: (r) => <span className="font-semibold text-slate-900">{r.assignedTo}</span>,
    },
    { key: "preSalesAgent", label: "Pre Sales Agent" },
    { key: "channelPartner", label: "Channel Partner" },
    {
      key: "cpPresent",
      label: "Is CP Present",
      render: (r) => <StatusBadge label={r.cpPresent} />,
    },
    {
      key: "siteVisitStatus",
      label: "Status",
      render: (r) => <StatusBadge label={r.siteVisitStatus || r.status || "Scheduled"} />,
    },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "Edit Visit", icon: Pencil, onClick: () => openEdit(r) },
            ...(r.siteVisitStatus !== "Completed"
              ? [
                  {
                    label: "Mark Completed",
                    icon: Check,
                    onClick: () => {
                      upsertItem(
                        "siteVisits",
                        { ...r, siteVisitStatus: "Completed", status: "Completed" },
                        "SV"
                      );
                      toast.success("Site visit marked completed.");
                    },
                  },
                ]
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
    const map = {};
    siteVisits.forEach((v) => {
      const key = v.project || "Unassigned";
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map).map(([label, value]) => ({ label, value }));
  }, [siteVisits]);

  return (
    <div className="space-y-4">
      {/* 4 Compact Horizontal KPI Boxes (Exact Screenshot #4) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <VisitKpiBox
          label="Today's Site Visit"
          value={kpis.today}
          icon={MapPin}
          iconTone="bg-blue-50 text-blue-600"
          active={kpiQuick === "today"}
          onClick={() => setKpiQuick((v) => (v === "today" ? "" : "today"))}
        />
        <VisitKpiBox
          label="Upcoming Site Visit"
          value={kpis.upcoming}
          icon={CalendarClock}
          iconTone="bg-emerald-50 text-emerald-600"
          active={kpiQuick === "upcoming"}
          onClick={() => setKpiQuick((v) => (v === "upcoming" ? "" : "upcoming"))}
        />
        <VisitKpiBox
          label="Pending Site Visit"
          value={kpis.pending}
          icon={Hourglass}
          iconTone="bg-indigo-50 text-indigo-600"
          active={kpiQuick === "pending"}
          onClick={() => setKpiQuick((v) => (v === "pending" ? "" : "pending"))}
        />
        <VisitKpiBox
          label="Completed Site Visit"
          value={kpis.completed}
          icon={Check}
          iconTone="bg-amber-50 text-amber-600"
          active={kpiQuick === "completed"}
          onClick={() => setKpiQuick((v) => (v === "completed" ? "" : "completed"))}
        />
      </div>

      {/* Expandable 16-Filter Panel */}
      {showFilters && (
        <FilterPanel
          title="Site Visit Filters"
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
          <FormField label="Project">
            <Select
              placeholder="All Projects"
              value={draftFilters.project}
              onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))}
              options={projects.map((p) => p.name)}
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
          <FormField label="Source">
            <Select
              placeholder="All Sources"
              value={draftFilters.source}
              onChange={(e) => setDraftFilters((p) => ({ ...p, source: e.target.value }))}
              options={LEAD_SOURCES}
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
          <FormField label="Channel Partner">
            <Select
              placeholder="All Partners"
              value={draftFilters.channelPartner}
              onChange={(e) => setDraftFilters((p) => ({ ...p, channelPartner: e.target.value }))}
              options={["Direct", ...channelPartners.map((c) => c.name)]}
            />
          </FormField>
          <FormField label="Sourcing Manager">
            <Select
              placeholder="All Managers"
              value={draftFilters.sourcingManager}
              onChange={(e) => setDraftFilters((p) => ({ ...p, sourcingManager: e.target.value }))}
              options={agents.map((a) => a.name)}
            />
          </FormField>
          <FormField label="Status">
            <Select
              placeholder="All Statuses"
              value={draftFilters.status}
              onChange={(e) => setDraftFilters((p) => ({ ...p, status: e.target.value }))}
              options={["Pending", "Upcoming", "Completed"]}
            />
          </FormField>
          <FormField label="Site Visit Status">
            <Select
              placeholder="All Visit Statuses"
              value={draftFilters.siteVisitStatus}
              onChange={(e) => setDraftFilters((p) => ({ ...p, siteVisitStatus: e.target.value }))}
              options={["Scheduled", "Completed", "Rescheduled", "No Show"]}
            />
          </FormField>
          <FormField label="Site Visit Type">
            <Select
              placeholder="All Types"
              value={draftFilters.siteVisitType}
              onChange={(e) => setDraftFilters((p) => ({ ...p, siteVisitType: e.target.value }))}
              options={SITE_VISIT_TYPES}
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
          <FormField label="Assigned By">
            <Select
              placeholder="Anyone"
              value={draftFilters.assignedBy}
              onChange={(e) => setDraftFilters((p) => ({ ...p, assignedBy: e.target.value }))}
              options={agents.map((a) => a.name)}
            />
          </FormField>
          <FormField label="Visit Frequency">
            <Select
              placeholder="All Frequencies"
              value={draftFilters.visitFrequency}
              onChange={(e) => setDraftFilters((p) => ({ ...p, visitFrequency: e.target.value }))}
              options={VISIT_FREQUENCIES}
            />
          </FormField>
          <FormField label="CP Present">
            <Select
              placeholder="Either"
              value={draftFilters.cpPresent}
              onChange={(e) => setDraftFilters((p) => ({ ...p, cpPresent: e.target.value }))}
              options={["Yes", "No"]}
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
        </FilterPanel>
      )}

      {/* Dense Site Visits Table Card */}
      <DataTable
        title="Site Visits"
        subtitle="Plan and track your site visits in one place."
        columns={columns}
        data={filteredVisits}
        searchKeys={["leadName", "mobile", "project", "channelPartner", "title", "remark"]}
        headerActions={
          <>
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add Site Visit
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
                <div className="absolute right-0 top-full mt-1 w-48 bg-white border border-slate-200 rounded-lg shadow-xl p-1 z-50">
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ ...EMPTY_FILTERS, cpPresent: "Yes" });
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-blue-50 hover:text-blue-700 rounded-md cursor-pointer"
                  >
                    CP Present Only
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFilters({ ...EMPTY_FILTERS, siteVisitStatus: "Completed" });
                      setMoreOpen(false);
                    }}
                    className="w-full text-left px-3 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-50 rounded-md cursor-pointer"
                  >
                    Completed Visits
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

      {/* Right Slide-Over Add / Edit Site Visit Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Site Visit" : "Schedule Site Visit"}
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
          <FormField label="Select Lead" required error={errors.leadId}>
            <Select
              placeholder="Search & Select Lead"
              value={form.leadId}
              onChange={(e) => setForm((p) => ({ ...p, leadId: e.target.value }))}
              options={leads.map((l) => ({ value: l.id, label: `${l.name} (${l.mobile})` }))}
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
          <FormField label="Visit Title" required error={errors.title} className="sm:col-span-2">
            <Input
              placeholder="e.g. Sample flat visit with family"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
              error={errors.title}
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
          <FormField label="Visit Type">
            <Select
              value={form.siteVisitType}
              onChange={(e) => setForm((p) => ({ ...p, siteVisitType: e.target.value }))}
              options={SITE_VISIT_TYPES}
            />
          </FormField>
          <FormField label="Visit Frequency">
            <Select
              value={form.visitFrequency}
              onChange={(e) => setForm((p) => ({ ...p, visitFrequency: e.target.value }))}
              options={VISIT_FREQUENCIES}
            />
          </FormField>
          <FormField label="Assigned To">
            <Select
              value={form.assignedTo}
              onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
              options={agents.map((a) => a.name)}
            />
          </FormField>
          <FormField label="Channel Partner">
            <Select
              value={form.channelPartner}
              onChange={(e) => setForm((p) => ({ ...p, channelPartner: e.target.value }))}
              options={["Direct", ...channelPartners.map((c) => c.name)]}
            />
          </FormField>
          <FormField label="CP Present">
            <Select
              value={form.cpPresent}
              onChange={(e) => setForm((p) => ({ ...p, cpPresent: e.target.value }))}
              options={["Yes", "No"]}
            />
          </FormField>
          <FormField label="Site Visit Status">
            <Select
              value={form.siteVisitStatus}
              onChange={(e) =>
                setForm((p) => ({
                  ...p,
                  siteVisitStatus: e.target.value,
                  status: e.target.value === "Completed" ? "Completed" : "Upcoming",
                }))
              }
              options={["Scheduled", "Completed", "Rescheduled", "No Show"]}
            />
          </FormField>
          <FormField label="Remark" className="sm:col-span-2">
            <Textarea
              rows={3}
              placeholder="Enter Remark"
              value={form.remark}
              onChange={(e) => setForm((p) => ({ ...p, remark: e.target.value }))}
            />
          </FormField>
        </form>
      </Drawer>

      {/* Analysis Modal */}
      <Modal
        isOpen={analysisOpen}
        onClose={() => setAnalysisOpen(false)}
        title="Site Visit Analysis by Project"
        size="md"
        footer={
          <Button variant="secondary" size="sm" onClick={() => setAnalysisOpen(false)}>
            Close
          </Button>
        }
      >
        {analysisData.length === 0 ? (
          <p className="text-xs text-slate-500 py-8 text-center">No site visit data available.</p>
        ) : (
          <BarChart data={analysisData} color="bg-blue-600" />
        )}
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("siteVisits", deleteTarget.id);
          toast.success("Site visit removed.");
          setDeleteTarget(null);
        }}
        title="Delete Site Visit"
        message={`Delete site visit "${deleteTarget?.title || "this visit"}"?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
