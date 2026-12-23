"use client";

import { useState } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TEAMS } from "@/data/mockData";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import { Users, UserCheck, UserX, Layers, Plus, Pencil, Trash2 } from "lucide-react";

const EMPTY_FORM = {
  name: "",
  email: "",
  phone: "",
  role: "Sales Executive",
  team: "Sales Alpha",
  status: "Active",
};

export default function UsersView() {
  const { toast } = useToast();
  const { agents, upsertItem, deleteItem } = useDemoData();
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
    const avatar = form.name
      .split(" ")
      .map((p) => p[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    upsertItem("agents", { ...(editing || {}), ...form, avatar }, "AGT");
    toast.success(editing ? "User updated." : "Team member added (demo state).");
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "ID", render: (r) => <span className="font-mono text-xs text-slate-500">{r.id}</span> },
    {
      key: "name",
      label: "User",
      sortable: true,
      render: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-full bg-blue-50 text-blue-700 font-bold text-[11px] flex items-center justify-center shrink-0">
            {r.avatar || "U"}
          </div>
          <div>
            <p className="font-semibold text-slate-900">{r.name}</p>
            <p className="text-[11px] text-slate-500">{r.email}</p>
          </div>
        </div>
      ),
    },
    { key: "phone", label: "Phone" },
    { key: "role", label: "Role" },
    { key: "team", label: "Team", render: (r) => <StatusBadge label={r.team} tone="indigo" /> },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "Edit User", icon: Pencil, onClick: () => { setEditing(r); setForm({ ...r }); setModalOpen(true); } },
            { label: "Delete User", icon: Trash2, danger: true, onClick: () => setDeleteTarget(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Users & Teams"
        subtitle="Manage sales agents, pre-sales executives, and team structures."
        actions={
          <Button
            variant="primary"
            onClick={() => {
              setEditing(null);
              setForm(EMPTY_FORM);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            <span>Add User</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Total Users" value={agents.length} icon={Users} accent="blue" />
        <KpiCard label="Active" value={agents.filter((a) => a.status === "Active").length} icon={UserCheck} accent="emerald" />
        <KpiCard label="Inactive" value={agents.filter((a) => a.status !== "Active").length} icon={UserX} accent="amber" />
        <KpiCard label="Teams" value={TEAMS.length} icon={Layers} accent="indigo" />
      </div>

      <DataTable
        columns={columns}
        data={agents}
        searchPlaceholder="Search name, email, role, team..."
      />

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit User" : "Add Team Member"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Add User"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Full Name" required><Input value={form.name} onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))} /></FormField>
          <FormField label="Email" required><Input type="email" value={form.email} onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))} /></FormField>
          <FormField label="Phone"><Input value={form.phone} onChange={(e) => setForm((p) => ({ ...p, phone: e.target.value }))} /></FormField>
          <FormField label="Role"><Select value={form.role} onChange={(e) => setForm((p) => ({ ...p, role: e.target.value }))} options={["Sales Director", "Sales Manager", "Sales Executive", "Pre-Sales Lead", "Pre-Sales Agent", "Closing Manager", "Sourcing Manager"]} /></FormField>
          <FormField label="Team"><Select value={form.team} onChange={(e) => setForm((p) => ({ ...p, team: e.target.value }))} options={TEAMS} /></FormField>
          <FormField label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Active", "Inactive"]} /></FormField>
        </form>
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("agents", deleteTarget.id);
          toast.success("User removed.");
          setDeleteTarget(null);
        }}
        title="Delete User"
        message={`Delete "${deleteTarget?.name || ""}" from demo users?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
