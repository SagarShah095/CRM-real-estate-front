"use client";

import { useState } from "react";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import { UsersRound, ShieldCheck, Headphones, Plus, Pencil, Trash2 } from "lucide-react";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  role: "Support Manager",
  dept: "Customer Success",
  clientsManaged: 0,
  status: "Active",
};

export default function InternalTeamPage() {
  const { toast } = useToast();
  const { saasTeam, upsertItem, deleteItem, addAuditLog } = useDemoData();
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    upsertItem("saasTeam", { ...(editing || {}), ...form, clientsManaged: Number(form.clientsManaged) || 0 }, "STM");
    addAuditLog("Vikram Rathore", editing ? "Team Member Updated" : "Team Member Added", form.name, "Low");
    toast.success(editing ? "Team member updated." : "Internal team member added.");
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "ID", render: (r) => <span className="font-mono text-xs text-slate-500">{r.id}</span> },
    { key: "name", label: "Team Member", sortable: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.name}</p><p className="text-[11px] text-slate-500">{r.email}</p></div> },
    { key: "phone", label: "Phone" },
    { key: "role", label: "Role", render: (r) => <StatusBadge label={r.role} tone="indigo" /> },
    { key: "dept", label: "Department" },
    { key: "clientsManaged", label: "Clients Managed", sortable: true },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "Edit Member", icon: Pencil, onClick: () => { setEditing(r); setForm({ ...r }); setModalOpen(true); } },
            { label: "Remove", icon: Trash2, danger: true, onClick: () => setDeleteTarget(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Internal Team">
      <div className="space-y-5">
        <PageHeader
          title="Internal Company Team"
          subtitle="Manage your team members who onboard, support, and bill client companies."
          actions={
            <Button variant="primary" onClick={() => { setEditing(null); setForm(EMPTY_FORM); setModalOpen(true); }}>
              <Plus className="h-4 w-4" />
              <span>Add Team Member</span>
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard label="Total Team" value={saasTeam.length} icon={UsersRound} accent="blue" />
          <KpiCard label="Super Admins" value={saasTeam.filter((m) => m.role === "Super Admin").length} icon={ShieldCheck} accent="indigo" />
          <KpiCard label="Support & CS" value={saasTeam.filter((m) => m.dept === "Technical Support" || m.dept === "Customer Success").length} icon={Headphones} accent="emerald" />
        </div>

        <DataTable columns={columns} data={saasTeam} searchPlaceholder="Search member, role, department..." />

        <Modal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          title={editing ? "Edit Team Member" : "Add Internal Team Member"}
          footer={
            <>
              <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Add Member"}</Button>
            </>
          }
        >
          <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Full Name" required><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></FormField>
            <FormField label="Work Email" required><Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></FormField>
            <FormField label="Phone"><Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} /></FormField>
            <FormField label="Role"><Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} options={["Super Admin", "Onboarding Lead", "Support Manager", "Billing Specialist", "Platform Engineer"]} /></FormField>
            <FormField label="Department"><Select value={form.dept} onChange={(e) => setForm((p) => ({ ...p, dept: e.target.value }))} options={["Executive", "Customer Success", "Technical Support", "Finance", "Engineering"]} /></FormField>
            <FormField label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Active", "Inactive"]} /></FormField>
          </form>
        </Modal>

        <ConfirmationModal
          isOpen={Boolean(deleteTarget)}
          onClose={() => setDeleteTarget(null)}
          onConfirm={() => {
            if (!deleteTarget?.id) return;
            deleteItem("saasTeam", deleteTarget.id);
            toast.success("Team member removed.");
            setDeleteTarget(null);
          }}
          title="Remove Team Member"
          message={`Remove "${deleteTarget?.name || ""}" from internal team?`}
          confirmText="Remove"
          variant="danger"
        />
      </div>
    </SuperAdminLayout>
  );
}
