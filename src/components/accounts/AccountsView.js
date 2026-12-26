"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { formatINR } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  Wallet,
  Building2,
  Landmark,
  Briefcase,
  Plus,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

const EMPTY_FORM = {
  name: "",
  type: "Corporate Buyer",
  industry: "IT & SaaS",
  contactPerson: "",
  email: "",
  phone: "",
  city: "Mumbai",
  gst: "",
  value: 5000000,
  status: "Active",
};

export default function AccountsView() {
  const { toast } = useToast();
  const { accounts, upsertItem, deleteItem } = useDemoData();
  const [typeFilter, setTypeFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const filtered = useMemo(
    () =>
      typeFilter ? accounts.filter((a) => a.type === typeFilter) : accounts,
    [accounts, typeFilter],
  );

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contactPerson.trim()) {
      toast.error("Account name and contact person are required.");
      return;
    }
    upsertItem(
      "accounts",
      {
        ...(editing || {}),
        ...form,
        value: Number(form.value) || 0,
      },
      "ACC",
    );
    toast.success(
      editing ? "Account updated." : "Account added to demo directory.",
    );
    setModalOpen(false);
  };

  const columns = [
    {
      key: "id",
      label: "Account ID",
      render: (r) => (
        <span className="font-mono font-semibold text-blue-600">{r.id}</span>
      ),
    },
    {
      key: "name",
      label: "Account Name",
      sortable: true,
      render: (r) => (
        <div>
          <p className="font-semibold text-slate-900">{r.name}</p>
          <p className="text-[11px] text-slate-500">{r.industry}</p>
        </div>
      ),
    },
    {
      key: "type",
      label: "Type",
      render: (r) => <StatusBadge label={r.type} tone="indigo" />,
    },
    { key: "contactPerson", label: "Primary Contact" },
    { key: "phone", label: "Phone" },
    { key: "city", label: "City" },
    {
      key: "value",
      label: "Account Value",
      sortable: true,
      render: (r) => (
        <span className="font-semibold text-slate-900">
          {formatINR(r.value)}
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
            { label: "View Details", icon: Eye, onClick: () => setSelected(r) },
            {
              label: "Edit Account",
              icon: Pencil,
              onClick: () => {
                setEditing(r);
                setForm({ ...r });
                setModalOpen(true);
              },
            },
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
      <PageHeader
        title="Accounts"
        subtitle="Manage corporate buyers, construction vendors, and banking finance partners."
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
            <span>Add Account</span>
          </Button>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard
          label="Total Accounts"
          value={accounts.length}
          icon={Wallet}
          accent="blue"
          onClick={() => setTypeFilter("")}
        />
        <KpiCard
          label="Corporate Buyers"
          value={accounts.filter((a) => a.type === "Corporate Buyer").length}
          icon={Building2}
          accent="indigo"
          onClick={() => setTypeFilter("Corporate Buyer")}
        />
        <KpiCard
          label="Vendors"
          value={accounts.filter((a) => a.type === "Vendor").length}
          icon={Briefcase}
          accent="amber"
          onClick={() => setTypeFilter("Vendor")}
        />
        <KpiCard
          label="Banking Partners"
          value={accounts.filter((a) => a.type === "Banking Partner").length}
          icon={Landmark}
          accent="emerald"
          onClick={() => setTypeFilter("Banking Partner")}
        />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search account, contact, GST, city..."
        onRowClick={(r) => setSelected(r)}
        toolbarRight={
          <Select
            placeholder="All Types"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            options={["Corporate Buyer", "Vendor", "Banking Partner"]}
            className="w-44"
          />
        }
      />

      <Drawer
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected?.name || "Account"}
        subtitle={`${selected?.id || ""} · ${selected?.type || ""}`}
      >
        {selected && (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selected.status} dot />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              {[
                ["Industry", selected.industry],
                ["Contact Person", selected.contactPerson],
                ["Phone", selected.phone],
                ["Email", selected.email || "—"],
                ["City", selected.city],
                ["GST Number", selected.gst || "—"],
                ["Portfolio Value", formatINR(selected.value)],
              ].map(([k, v]) => (
                <div
                  key={k}
                  className="flex justify-between py-1 border-b border-slate-200/50 last:border-0"
                >
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Account" : "Add Business Account"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editing ? "Save Changes" : "Add Account"}
            </Button>
          </>
        }
      >
        <form
          onSubmit={handleSave}
          className="grid grid-cols-1 sm:grid-cols-2 gap-4"
        >
          <FormField label="Account Name" required>
            <Input
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
            />
          </FormField>
          <FormField label="Type">
            <Select
              value={form.type}
              onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
              options={["Corporate Buyer", "Vendor", "Banking Partner"]}
            />
          </FormField>
          <FormField label="Industry">
            <Input
              value={form.industry}
              onChange={(e) =>
                setForm((p) => ({ ...p, industry: e.target.value }))
              }
            />
          </FormField>
          <FormField label="Primary Contact" required>
            <Input
              value={form.contactPerson}
              onChange={(e) =>
                setForm((p) => ({ ...p, contactPerson: e.target.value }))
              }
            />
          </FormField>
          <FormField label="Email">
            <Input
              type="email"
              value={form.email}
              onChange={(e) =>
                setForm((p) => ({ ...p, email: e.target.value }))
              }
            />
          </FormField>
          <FormField label="Phone">
            <Input
              value={form.phone}
              onChange={(e) =>
                setForm((p) => ({ ...p, phone: e.target.value }))
              }
            />
          </FormField>
          <FormField label="City">
            <Input
              value={form.city}
              onChange={(e) => setForm((p) => ({ ...p, city: e.target.value }))}
            />
          </FormField>
          <FormField label="GST Number">
            <Input
              value={form.gst}
              onChange={(e) => setForm((p) => ({ ...p, gst: e.target.value }))}
            />
          </FormField>
          <FormField label="Account Value (₹)">
            <Input
              type="number"
              value={form.value}
              onChange={(e) =>
                setForm((p) => ({ ...p, value: e.target.value }))
              }
            />
          </FormField>
          <FormField label="Status">
            <Select
              value={form.status}
              onChange={(e) =>
                setForm((p) => ({ ...p, status: e.target.value }))
              }
              options={["Active", "Pending", "Inactive"]}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("accounts", deleteTarget.id);
          toast.success("Account deleted.");
          setDeleteTarget(null);
        }}
        title="Delete Account"
        message={`Delete "${deleteTarget?.name || ""}"?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
