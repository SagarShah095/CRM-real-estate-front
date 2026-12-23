"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import { useSearchParams, useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import {
  TODAY_ISO,
  LEAD_STAGES,
  LEAD_SOURCES,
  TEAMS,
} from "@/data/mockData";
import { downloadCSV, formatDate } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import FilterPanel from "@/components/ui/FilterPanel";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  Users,
  Sparkles,
  AlertCircle,
  UserX,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

const EMPTY_FORM = {
  name: "",
  mobile: "",
  email: "",
  project: "",
  config: "2 BHK",
  budget: "₹90 L - ₹1.20 Cr",
  source: "Website",
  stage: "Fresh",
  assignedTo: "",
  team: "Sales Alpha",
  channelPartner: "Direct",
  city: "Mumbai",
  leadType: "Fresh",
};

export default function LeadsView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { leads, projects, agents, channelPartners, upsertItem, deleteItem } =
    useDemoData();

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

  const [modalOpen, setModalOpen] = useState(
    () => searchParams?.get("action") === "new"
  );
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(() => ({
    ...EMPTY_FORM,
    project: projects[0]?.name || "",
    assignedTo: agents[0]?.name || "",
  }));
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filteredLeads = useMemo(() => {
    return leads.filter((l) => {
      if (filters.stage && l.stage !== filters.stage) return false;
      if (filters.source && l.source !== filters.source) return false;
      if (filters.project && l.project !== filters.project) return false;
      if (filters.assignedTo && l.assignedTo !== filters.assignedTo) return false;
      if (filters.leadType && l.leadType !== filters.leadType) return false;
      if (filters.special === "untouched" && !l.untouched) return false;
      if (
        filters.special === "unassigned" &&
        l.assignedTo &&
        l.assignedTo !== "Unassigned"
      )
        return false;
      if (filters.date === "today" && l.createdDate !== TODAY_ISO) return false;
      return true;
    });
  }, [leads, filters]);

  const activeCount = Object.values(filters).filter(Boolean).length;

  const openCreate = () => {
    setEditing(null);
    setForm({
      ...EMPTY_FORM,
      project: projects[0]?.name || "",
      assignedTo: agents[0]?.name || "",
    });
    setErrors({});
    setModalOpen(true);
  };

  const openEdit = (lead) => {
    setEditing(lead);
    setForm({
      name: lead.name || "",
      mobile: lead.mobile || "",
      email: lead.email || "",
      project: lead.project || "",
      config: lead.config || "2 BHK",
      budget: lead.budget || "",
      source: lead.source || "Website",
      stage: lead.stage || "Fresh",
      assignedTo: lead.assignedTo || "Unassigned",
      team: lead.team || "Sales Alpha",
      channelPartner: lead.channelPartner || "Direct",
      city: lead.city || "",
      leadType: lead.leadType || "Fresh",
    });
    setErrors({});
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Lead name is required.";
    if (!form.mobile.trim()) errs.mobile = "Mobile number is required.";
    if (!form.project) errs.project = "Select a project.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const isNew = !editing;
    upsertItem(
      "leads",
      {
        ...(editing || {}),
        ...form,
        createdDate: editing?.createdDate || TODAY_ISO,
        lastFollowUp: editing?.lastFollowUp || "—",
        preSalesAgent: editing?.preSalesAgent || "Neha Kulkarni",
        untouched: isNew ? true : editing.untouched,
        notes: editing?.notes || [],
        timeline: editing?.timeline || [
          {
            id: `t-${Date.now()}`,
            date: "Just now",
            type: "Lead Created",
            detail: `Added via ${form.source} (frontend demo).`,
          },
        ],
      },
      "LD"
    );
    toast.success(isNew ? "Lead created in demo store." : "Lead updated.");
    setModalOpen(false);
  };

  const columns = [
    {
      key: "id",
      label: "Lead ID",
      sortable: true,
      render: (r) => (
        <Link
          href={`/admin/crm/leads/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="font-mono text-xs font-semibold text-blue-600 hover:underline"
        >
          {r.id}
        </Link>
      ),
    },
    {
      key: "name",
      label: "Lead Name",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.email || "—"}</p>
        </div>
      ),
    },
    { key: "mobile", label: "Mobile" },
    {
      key: "project",
      label: "Project Interest",
      render: (r) => (
        <div>
          <p className="font-medium text-slate-800">{r.project}</p>
          <p className="text-[11px] text-slate-500">
            {r.config} · {r.budget}
          </p>
        </div>
      ),
    },
    { key: "source", label: "Source" },
    {
      key: "stage",
      label: "Stage",
      render: (r) => <StatusBadge label={r.stage} dot />,
    },
    {
      key: "assignedTo",
      label: "Assigned Agent",
      render: (r) =>
        r.assignedTo === "Unassigned" ? (
          <StatusBadge label="Unassigned" tone="rose" />
        ) : (
          r.assignedTo
        ),
    },
    {
      key: "createdDate",
      label: "Created",
      sortable: true,
      render: (r) => formatDate(r.createdDate),
    },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            {
              label: "View Lead Details",
              icon: Eye,
              onClick: () => router.push(`/admin/crm/leads/${r.id}`),
            },
            { label: "Edit Lead", icon: Pencil, onClick: () => openEdit(r) },
            {
              label: "Delete Lead",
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
      <PageHeader
        title="CRM Leads"
        subtitle="Track inquiries, pipeline stages, follow-ups, and agent assignments."
        badge={`${leads.length} Leads`}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                downloadCSV("CRM Software-leads.csv", filteredLeads);
                toast.success("Leads exported to CSV.");
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              <span>Add Lead</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Total Leads"
          value={leads.length}
          icon={Users}
          accent="blue"
          onClick={() => {
            const empty = { stage: "", source: "", project: "", assignedTo: "", leadType: "", special: "", date: "" };
            setDraftFilters(empty);
            setFilters(empty);
          }}
        />
        <KpiCard
          label="Fresh Leads"
          value={leads.filter((l) => l.leadType === "Fresh").length}
          icon={Sparkles}
          accent="sky"
          onClick={() => {
            const next = { ...draftFilters, leadType: "Fresh", special: "" };
            setDraftFilters(next);
            setFilters(next);
          }}
        />
        <KpiCard
          label="Untouched"
          value={leads.filter((l) => l.untouched).length}
          icon={AlertCircle}
          accent="amber"
          onClick={() => {
            const next = { ...draftFilters, special: "untouched", leadType: "" };
            setDraftFilters(next);
            setFilters(next);
          }}
        />
        <KpiCard
          label="Unassigned"
          value={leads.filter((l) => !l.assignedTo || l.assignedTo === "Unassigned").length}
          icon={UserX}
          accent="rose"
          onClick={() => {
            const next = { ...draftFilters, special: "unassigned", leadType: "" };
            setDraftFilters(next);
            setFilters(next);
          }}
        />
      </div>

      <FilterPanel
        title="Lead Filters"
        activeCount={activeCount}
        onSearch={() => setFilters(draftFilters)}
        onClear={() => {
          const empty = { stage: "", source: "", project: "", assignedTo: "", leadType: "", special: "", date: "" };
          setDraftFilters(empty);
          setFilters(empty);
        }}
      >
        <FormField label="Stage">
          <Select
            placeholder="All Stages"
            value={draftFilters.stage}
            onChange={(e) => setDraftFilters((p) => ({ ...p, stage: e.target.value }))}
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
        <FormField label="Project">
          <Select
            placeholder="All Projects"
            value={draftFilters.project}
            onChange={(e) => setDraftFilters((p) => ({ ...p, project: e.target.value }))}
            options={projects.map((p) => p.name)}
          />
        </FormField>
        <FormField label="Assigned Agent">
          <Select
            placeholder="All Agents"
            value={draftFilters.assignedTo}
            onChange={(e) => setDraftFilters((p) => ({ ...p, assignedTo: e.target.value }))}
            options={["Unassigned", ...agents.map((a) => a.name)]}
          />
        </FormField>
        <FormField label="Lead Type">
          <Select
            placeholder="All Types"
            value={draftFilters.leadType}
            onChange={(e) => setDraftFilters((p) => ({ ...p, leadType: e.target.value }))}
            options={["Fresh", "Returning"]}
          />
        </FormField>
      </FilterPanel>

      <DataTable
        columns={columns}
        data={filteredLeads}
        searchPlaceholder="Search lead name, ID, mobile, email, project..."
        searchKeys={["id", "name", "mobile", "email", "project", "source", "stage"]}
        onRowClick={(row) => router.push(`/admin/crm/leads/${row.id}`)}
      />

      {/* Add / Edit Lead Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Lead" : "Create New Lead"}
        subtitle="Saved locally in browser state (frontend demo)."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editing ? "Save Changes" : "Create Lead"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" required error={errors.name}>
            <Input
              placeholder="e.g. Rohan Verma"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
          </FormField>
          <FormField label="Mobile Number" required error={errors.mobile}>
            <Input
              placeholder="+91 98201 00000"
              value={form.mobile}
              onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
              error={errors.mobile}
            />
          </FormField>
          <FormField label="Email Address">
            <Input
              type="email"
              placeholder="lead@example.com"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </FormField>
          <FormField label="City">
            <Input
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
          </FormField>
          <FormField label="Project Interest" required error={errors.project}>
            <Select
              placeholder="Select project"
              value={form.project}
              onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))}
              options={projects.map((p) => p.name)}
              error={errors.project}
            />
          </FormField>
          <FormField label="Configuration">
            <Select
              value={form.config}
              onChange={(e) => setForm((p) => ({ ...p, config: e.target.value }))}
              options={["1 BHK", "2 BHK", "3 BHK", "4 BHK", "4 BHK Duplex", "Office Suite"]}
            />
          </FormField>
          <FormField label="Budget Range">
            <Input
              value={form.budget}
              onChange={(e) => setForm((p) => ({ ...p, budget: e.target.value }))}
            />
          </FormField>
          <FormField label="Lead Source">
            <Select
              value={form.source}
              onChange={(e) => setForm((p) => ({ ...p, source: e.target.value }))}
              options={LEAD_SOURCES}
            />
          </FormField>
          <FormField label="Lead Stage">
            <Select
              value={form.stage}
              onChange={(e) => setForm((p) => ({ ...p, stage: e.target.value }))}
              options={LEAD_STAGES}
            />
          </FormField>
          <FormField label="Assigned Agent">
            <Select
              value={form.assignedTo}
              onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
              options={["Unassigned", ...agents.map((a) => a.name)]}
            />
          </FormField>
          <FormField label="Team">
            <Select
              value={form.team}
              onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))}
              options={TEAMS}
            />
          </FormField>
          <FormField label="Channel Partner">
            <Select
              value={form.channelPartner}
              onChange={(e) => setForm((p) => ({ ...p, channelPartner: e.target.value }))}
              options={["Direct", ...channelPartners.map((c) => c.name)]}
            />
          </FormField>
        </form>
      </Modal>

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
        message={`Remove lead "${deleteTarget?.name || ""}" (${deleteTarget?.id || ""}) from demo data?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
