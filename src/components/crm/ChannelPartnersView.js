"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { downloadCSV } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import { Eye, Pencil, Trash2 } from "lucide-react";

const EMPTY_FORM = {
  name: "",
  owner: "",
  mobile: "",
  email: "",
  category: "Gold",
  rera: "",
  address: "",
};

export default function ChannelPartnersView() {
  const router = useRouter();
  const { toast } = useToast();
  const { channelPartners, upsertItem, deleteItem } = useDemoData();

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setDrawerOpen(true);
  };

  const openEdit = (cp) => {
    setEditing(cp);
    setForm({
      name: cp.name || "",
      owner: cp.owner || "",
      mobile: cp.mobile || "",
      email: cp.email || "",
      category: cp.category || "Gold",
      rera: cp.rera || "",
      address: cp.address || "",
    });
    setErrors({});
    setDrawerOpen(true);
  };

  const handleSave = async (e) => {
    e?.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Company name is required.";
    if (!form.owner.trim()) errs.owner = "Owner name is required.";
    if (!form.mobile.trim()) errs.mobile = "Mobile number is required.";
    if (!form.rera.trim()) errs.rera = "RERA number is required.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const res = await upsertItem(
      "channelPartners",
      {
        ...(editing || {}),
        ...form,
        sourcingManager: editing?.sourcingManager || "—",
        leadsSubmitted: editing?.leadsSubmitted ?? 0,
        visitsCompleted: editing?.visitsCompleted ?? 0,
        bookingsDone: editing?.bookingsDone ?? 0,
        status: editing?.status || "Active",
        joinedDate: editing?.joinedDate || TODAY_ISO,
        activities: editing?.activities || [],
      },
      "CP"
    );
    if (res?.success === false) {
      toast.error(res.message || "Failed to save channel partner.");
      return;
    }
    toast.success(
      editing ? "Channel Partner company updated." : "Channel Partner company added."
    );
    setDrawerOpen(false);
  };

  const columns = [
    {
      key: "id",
      label: "Company ID",
      sortable: true,
      render: (r) => (
        <Link
          href={`/admin/crm/channel-partner/${r.id}`}
          onClick={(e) => e.stopPropagation()}
          className="font-mono text-xs font-semibold text-blue-600 hover:underline"
        >
          {r.id}
        </Link>
      ),
    },
    {
      key: "name",
      label: "Company Name",
      sortable: true,
      render: (r) => <span className="font-semibold text-slate-900">{r.name}</span>,
    },
    { key: "owner", label: "Owner" },
    { key: "mobile", label: "Mobile" },
    { key: "email", label: "Email" },
    {
      key: "category",
      label: "Category",
      render: (r) => <StatusBadge label={r.category} />,
    },
    {
      key: "rera",
      label: "RERA Number",
      render: (r) => <span className="font-mono text-[11px]">{r.rera}</span>,
    },
    {
      key: "address",
      label: "Address",
      render: (r) => (
        <span className="max-w-[200px] truncate block text-slate-500" title={r.address}>
          {r.address}
        </span>
      ),
    },
    {
      key: "action",
      label: "Action",
      render: (r) => (
        <RowActionMenu
          items={[
            {
              label: "View Profile",
              icon: Eye,
              onClick: () => router.push(`/admin/crm/channel-partner/${r.id}`),
            },
            { label: "Edit Company", icon: Pencil, onClick: () => openEdit(r) },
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
    <div className="space-y-4">
      <DataTable
        title="Channel Partner Companies"
        subtitle="Manage broker companies, RERA compliance, and partner performance in one place."
        columns={columns}
        data={channelPartners}
        searchKeys={["id", "name", "owner", "mobile", "email", "rera", "category"]}
        onRowClick={(row) => router.push(`/admin/crm/channel-partner/${row.id}`)}
        headerActions={
          <>
            <Button variant="primary" size="sm" onClick={openCreate}>
              Add Company
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                downloadCSV("crm-software-channel-partners.csv", channelPartners);
                toast.success("Channel partners exported.");
              }}
            >
              Export
            </Button>
          </>
        }
      />

      {/* Right Slide-Over Add / Edit Company Drawer */}
      <Drawer
        isOpen={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        title={editing ? "Edit Channel Partner Company" : "Add Channel Partner Company"}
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
          <FormField label="Company Name" required error={errors.name}>
            <Input
              placeholder="e.g. Apex Realty Advisory"
              value={form.name}
              onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
              error={errors.name}
            />
          </FormField>
          <FormField label="Owner Name" required error={errors.owner}>
            <Input
              placeholder="e.g. Rajesh Malhotra"
              value={form.owner}
              onChange={(e) => setForm((p) => ({ ...p, owner: e.target.value }))}
              error={errors.owner}
            />
          </FormField>
          <FormField label="Mobile" required error={errors.mobile}>
            <Input
              placeholder="+91 98110 00000"
              value={form.mobile}
              onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))}
              error={errors.mobile}
            />
          </FormField>
          <FormField label="Email">
            <Input
              type="email"
              placeholder="partner@company.com"
              value={form.email}
              onChange={(e) => setForm((p) => ({ ...p, email: e.target.value }))}
            />
          </FormField>
          <FormField label="Category">
            <Select
              value={form.category}
              onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
              options={["Platinum", "Gold", "Silver", "Bronze"]}
            />
          </FormField>
          <FormField label="RERA Number" required error={errors.rera}>
            <Input
              placeholder="A51900018821"
              value={form.rera}
              onChange={(e) => setForm((p) => ({ ...p, rera: e.target.value }))}
              error={errors.rera}
            />
          </FormField>
          <FormField label="Address" className="sm:col-span-2">
            <Textarea
              rows={3}
              placeholder="Office address, city, pin code..."
              value={form.address}
              onChange={(e) => setForm((p) => ({ ...p, address: e.target.value }))}
            />
          </FormField>
        </form>
      </Drawer>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id) return;
          deleteItem("channelPartners", deleteTarget.id);
          toast.success("Channel partner deleted.");
          setDeleteTarget(null);
        }}
        title="Delete Channel Partner"
        message={`Delete "${deleteTarget?.name || ""}" (${deleteTarget?.id || ""})?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
