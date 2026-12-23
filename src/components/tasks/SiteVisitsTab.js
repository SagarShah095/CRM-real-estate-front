"use client";

import { useState, useMemo } from "react";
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
import { formatDate } from "@/utils/formatters";
import { KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  MapPin,
  Clock,
  AlertCircle,
  CheckCircle2,
  Plus,
  Pencil,
  Trash2,
  Check,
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

  const [draftFilters, setDraftFilters] = useState(EMPTY_FILTERS);
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [kpiQuick, setKpiQuick] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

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
    setModalOpen(true);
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
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.title.trim()) errs.title = "Visit title is required.";
    if (!form.leadId) errs.leadId = "Select a lead.";
    if (!form.project) errs.project = "Select a project.";
    if (!form.scheduleDate) errs.scheduleDate = "Select visit date.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const leadObj = leads.find((l) => l.id === form.leadId);
    const agentObj = agents.find((a) => a.name === form.assignedTo);

    upsertItem(
      "siteVisits",
      {
        ...(editing || {}),
        ...form,
        createdDate: editing?.createdDate || TODAY_ISO,
        leadName: leadObj?.name || editing?.leadName || "Prospect",
        mobile: leadObj?.mobile || editing?.mobile || "—",
        source: leadObj?.source || editing?.source || "Walk-In",
        leadStage: leadObj?.stage || editing?.leadStage || "Site Visit Scheduled",
        preSalesAgent: leadObj?.preSalesAgent || "Neha Kulkarni",
        assignedBy: editing?.assignedBy || "Aarav Mehta",
        sourcingManager: form.channelPartner !== "Direct" ? "Rohan Kapoor" : "—",
        team: agentObj?.team || "Sales Alpha",
        entityType: "Lead",
      },
      "SV"
    );
    toast.success(
      editing ? "Site visit updated." : "Site visit scheduled (demo state)."
    );
    setModalOpen(false);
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
      render: (r) => <span className="font-semibold text-slate-900">{r.leadName}</span>,
    },
    { key: "mobile", label: "Mobile" },
    { key: "category", label: "Category" },
    { key: "visitFrequency", label: "Visit Frequency" },
    { key: "project", label: "Project" },
    {
      key: "scheduleDate",
      label: "Schedule Date",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-medium text-slate-800">{formatDate(r.scheduleDate)}</p>
          <p className="text-[11px] text-slate-400">{r.scheduleTime}</p>
        </div>
      ),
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
    { key: "assignedTo", label: "Assigned To" },
    { key: "preSalesAgent", label: "Pre-Sales Agent" },
    { key: "channelPartner", label: "Channel Partner" },
    {
      key: "cpPresent",
      label: "CP Present",
      render: (r) => <StatusBadge label={r.cpPresent} />,
    },
    {
      key: "action",
      label: "Action",
      align: "right",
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

  return (
    <div className="space-y-5">
      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Today's Site Visits"
          value={kpis.today}
          icon={MapPin}
          accent="blue"
          active={kpiQuick === "today"}
          onClick={() => setKpiQuick((v) => (v === "today" ? "" : "today"))}
        />
        <KpiCard
          label="Upcoming Site Visits"
          value={kpis.upcoming}
          icon={Clock}
          accent="violet"
          active={kpiQuick === "upcoming"}
          onClick={() => setKpiQuick((v) => (v === "upcoming" ? "" : "upcoming"))}
        />
        <KpiCard
          label="Pending Site Visits"
          value={kpis.pending}
          icon={AlertCircle}
          accent="amber"
          active={kpiQuick === "pending"}
          onClick={() => setKpiQuick((v) => (v === "pending" ? "" : "pending"))}
        />
        <KpiCard
          label="Completed Site Visits"
          value={kpis.completed}
          icon={CheckCircle2}
          accent="emerald"
          active={kpiQuick === "completed"}
          onClick={() => setKpiQuick((v) => (v === "completed" ? "" : "completed"))}
        />
      </div>

      {/* 16 Filters */}
      <FilterPanel
        title="Site Visit Filters (16)"
        activeCount={activeFilterCount}
        onSearch={() => setFilters(draftFilters)}
        onClear={() => {
          setDraftFilters(EMPTY_FILTERS);
          setFilters(EMPTY_FILTERS);
          setKpiQuick("");
        }}
        extraActions={
          <Button variant="primary" size="sm" onClick={openCreate}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Site Visit</span>
          </Button>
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
            options={["Rohan Kapoor", "Kavita Verma"]}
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

      {/* Table */}
      <DataTable
        columns={columns}
        data={filteredVisits}
        searchPlaceholder="Search lead, project, channel partner, remark..."
        searchKeys={["leadName", "mobile", "project", "channelPartner", "title", "remark"]}
      />

      {/* Add / Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Site Visit" : "Schedule Site Visit"}
        subtitle="Frontend-only demo record — persisted in localStorage."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editing ? "Save Changes" : "Schedule Visit"}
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
              placeholder="Client feedback or visit preparation notes..."
              value={form.remark}
              onChange={(e) => setForm((p) => ({ ...p, remark: e.target.value }))}
            />
          </FormField>
        </form>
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
