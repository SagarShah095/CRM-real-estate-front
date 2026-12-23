"use client";

import { useState, useMemo, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/context/ToastContext";
import { SAAS_PLANS, SAAS_MODULES, TODAY_ISO } from "@/data/mockData";
import { formatINR, formatDate, downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { ProgressBar } from "@/components/ui/Charts";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import PageLoader from "@/components/common/PageLoader";
import {
  Building2,
  CheckCircle2,
  Clock,
  AlertCircle,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
  ExternalLink,
  Power,
} from "lucide-react";

const PLAN_MRR = { Basic: 9500, Pro: 22000, Enterprise: 45000 };

const EMPTY_FORM = {
  companyName: "",
  adminName: "",
  email: "",
  phone: "",
  city: "Mumbai",
  plan: "Pro",
  status: "Active",
  seats: 20,
};

function TenantsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { toast } = useToast();
  const { switchDemoPortal } = useAuth();
  const { tenants, upsertItem, deleteItem, addAuditLog } = useDemoData();

  const [statusFilter, setStatusFilter] = useState("");
  const [planFilter, setPlanFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(() => searchParams?.get("action") === "new");
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(() => {
    return tenants.filter((t) => {
      if (statusFilter && t.status !== statusFilter) return false;
      if (planFilter && t.plan !== planFilter) return false;
      return true;
    });
  }, [tenants, statusFilter, planFilter]);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.companyName.trim() || !form.adminName.trim() || !form.email.trim()) {
      toast.error("Company name, admin name, and email are required.");
      return;
    }
    const isNew = !editing;
    const mrr = form.status === "Trial" ? 0 : PLAN_MRR[form.plan] || 22000;
    upsertItem(
      "tenants",
      {
        ...(editing || {}),
        ...form,
        seats: Number(form.seats) || 10,
        usedSeats: editing?.usedSeats ?? 1,
        mrr,
        leadsCount: editing?.leadsCount ?? 0,
        joinedDate: editing?.joinedDate || TODAY_ISO,
        lastLogin: editing?.lastLogin || TODAY_ISO,
        inactiveDays: editing?.inactiveDays ?? 0,
        modules:
          editing?.modules ||
          (form.plan === "Enterprise"
            ? [...SAAS_MODULES]
            : ["Dashboard", "Tasks", "CRM Leads", "Reports", "Support"]),
      },
      "TN"
    );
    addAuditLog(
      "Vikram Rathore",
      isNew ? "Client Provisioned" : "Client Updated",
      `${form.companyName} (${form.plan})`,
      "Low"
    );
    toast.success(isNew ? "New client company provisioned." : "Client company updated.");
    setModalOpen(false);
  };

  const toggleStatus = (tenant) => {
    const next = tenant.status === "Suspended" ? "Active" : "Suspended";
    upsertItem("tenants", { ...tenant, status: next }, "TN");
    addAuditLog(
      "Vikram Rathore",
      next === "Suspended" ? "Client Suspended" : "Client Reactivated",
      tenant.companyName,
      next === "Suspended" ? "High" : "Low"
    );
    toast.info(`${tenant.companyName} marked ${next}.`);
  };

  const columns = [
    {
      key: "id",
      label: "Client ID",
      render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span>,
    },
    {
      key: "companyName",
      label: "Company",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.companyName}</p>
          <p className="text-[11px] text-slate-500">{r.adminName} · {r.email}</p>
        </div>
      ),
    },
    { key: "city", label: "City" },
    { key: "plan", label: "Plan", render: (r) => <StatusBadge label={r.plan} tone="indigo" /> },
    {
      key: "seats",
      label: "Seats",
      render: (r) => `${r.usedSeats}/${r.seats}`,
    },
    {
      key: "mrr",
      label: "MRR",
      sortable: true,
      render: (r) => <span className="font-semibold text-slate-900">{r.mrr ? formatINR(r.mrr) : "Trial"}</span>,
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
            { label: "View Details", icon: Eye, onClick: () => setSelected(r) },
            {
              label: "Open Client CRM",
              icon: ExternalLink,
              onClick: () => {
                addAuditLog("Vikram Rathore", "Opened Client Portal", r.companyName, "Low");
                const dest = switchDemoPortal("client", r.companyName);
                router.push(dest);
              },
            },
            {
              label: "Edit Client",
              icon: Pencil,
              onClick: () => {
                setEditing(r);
                setForm({
                  companyName: r.companyName,
                  adminName: r.adminName,
                  email: r.email,
                  phone: r.phone,
                  city: r.city,
                  plan: r.plan,
                  status: r.status,
                  seats: r.seats,
                });
                setModalOpen(true);
              },
            },
            {
              label: r.status === "Suspended" ? "Reactivate" : "Suspend",
              icon: Power,
              onClick: () => toggleStatus(r),
            },
            { label: "Delete", icon: Trash2, danger: true, onClick: () => setDeleteTarget(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Client Companies">
      <div className="space-y-5">
        <PageHeader
          title="Client Companies"
          subtitle="Provision, monitor, suspend, and open client CRM workspaces."
          badge={`${tenants.length} Clients`}
          actions={
            <>
              <Button
                variant="secondary"
                onClick={() => {
                  downloadCSV("crm-software-clients.csv", filtered);
                  toast.success("Client list exported.");
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>Export</span>
              </Button>
              <Button
                variant="primary"
                onClick={() => {
                  setEditing(null);
                  setForm(EMPTY_FORM);
                  setModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                <span>Add Client Company</span>
              </Button>
            </>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Total Clients" value={tenants.length} icon={Building2} accent="blue" onClick={() => setStatusFilter("")} />
          <KpiCard label="Active" value={tenants.filter((t) => t.status === "Active").length} icon={CheckCircle2} accent="emerald" onClick={() => setStatusFilter("Active")} />
          <KpiCard label="Trial" value={tenants.filter((t) => t.status === "Trial").length} icon={Clock} accent="sky" onClick={() => setStatusFilter("Trial")} />
          <KpiCard label="Suspended" value={tenants.filter((t) => t.status === "Suspended").length} icon={AlertCircle} accent="rose" onClick={() => setStatusFilter("Suspended")} />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          searchPlaceholder="Search company, admin, email, ID..."
          onRowClick={(r) => setSelected(r)}
          toolbarRight={
            <div className="flex items-center gap-2">
              <Select placeholder="All Plans" value={planFilter} onChange={(e) => setPlanFilter(e.target.value)} options={SAAS_PLANS} className="w-32" />
              <Select placeholder="All Statuses" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={["Active", "Trial", "Suspended"]} className="w-36" />
            </div>
          }
        />

        <Drawer
          isOpen={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={selected?.companyName || "Client Details"}
          subtitle={`${selected?.id || ""} · ${selected?.plan || ""} Plan`}
          footer={
            selected && (
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  const dest = switchDemoPortal("client", selected.companyName);
                  setSelected(null);
                  router.push(dest);
                }}
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Open Client CRM
              </Button>
            )
          }
        >
          {selected && (
            <div className="space-y-5 text-xs">
              <div className="flex items-center gap-2">
                <StatusBadge label={selected.status} dot />
                <StatusBadge label={selected.plan} tone="indigo" />
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
                {[
                  ["Admin Contact", selected.adminName],
                  ["Email", selected.email],
                  ["Phone", selected.phone],
                  ["City", selected.city],
                  ["Joined", formatDate(selected.joinedDate)],
                  ["Last Login", formatDate(selected.lastLogin)],
                  ["Leads Stored", selected.leadsCount?.toLocaleString("en-IN")],
                  ["Monthly Billing", selected.mrr ? formatINR(selected.mrr) : "Free Trial"],
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between py-1 border-b border-slate-200/50 last:border-0">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold text-slate-900">{v}</span>
                  </div>
                ))}
              </div>
              <ProgressBar label="User Seats Used" value={selected.usedSeats} max={selected.seats} valueLabel={`${selected.usedSeats} / ${selected.seats}`} />
              <div>
                <p className="font-semibold text-slate-800 mb-2">Enabled Modules ({selected.modules?.length || 0})</p>
                <div className="flex flex-wrap gap-1.5">
                  {(selected.modules || []).map((m) => (
                    <StatusBadge key={m} label={m} tone="blue" />
                  ))}
                </div>
              </div>
            </div>
          )}
        </Drawer>

        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "Edit Client Company" : "Provision New Client Company"}
          subtitle="Saved locally in frontend demo state."
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Provision Client"}</Button>
            </>
          }
        >
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Company Name" required className="sm:col-span-2">
              <Input value={form.companyName} onChange={(e) => setForm((p) => ({ ...p, companyName: e.target.value }))} />
            </FormField>
            <FormField label="Client Admin Name" required>
              <Input value={form.adminName} onChange={(e) => setForm((p) => ({ ...p, adminName: e.target.value }))} />
            </FormField>
            <FormField label="Admin Email" required>
              <Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} />
            </FormField>
            <FormField label="Phone">
              <Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} />
            </FormField>
            <FormField label="City">
              <Input value={form.city} onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))} />
            </FormField>
            <FormField label="Subscription Plan">
              <Select value={form.plan} onChange={(e) => setForm((p) => ({ ...p, plan: e.target.value }))} options={SAAS_PLANS} />
            </FormField>
            <FormField label="Status">
              <Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Active", "Trial", "Suspended"]} />
            </FormField>
            <FormField label="Licensed User Seats">
              <Input type="number" min="1" value={form.seats} onChange={(e) => setForm((p) => ({ ...p, seats: e.target.value }))} />
            </FormField>
          </form>
        </Modal>

        <ConfirmationModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (!deleteTarget?.id) return;
            deleteItem("tenants", deleteTarget.id);
            addAuditLog("Vikram Rathore", "Client Deleted", deleteTarget?.companyName || "Client", "High");
            toast.success("Client company removed.");
            setDeleteTarget(null);
          }}
          title="Delete Client Company"
          message={`Delete "${deleteTarget?.companyName || ""}" from the demo platform?`}
          confirmText="Delete"
          variant="danger"
        />
      </div>
    </SuperAdminLayout>
  );
}

export default function TenantsPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading Client Companies..." />}>
      <TenantsContent />
    </Suspense>
  );
}
