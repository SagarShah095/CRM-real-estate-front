"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  Handshake,
  Award,
  Users,
  CalendarCheck,
  Plus,
  Download,
  Eye,
  Pencil,
  Trash2,
} from "lucide-react";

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

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setErrors({});
    setModalOpen(true);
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
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.name.trim()) errs.name = "Company name is required.";
    if (!form.owner.trim()) errs.owner = "Owner name is required.";
    if (!form.mobile.trim()) errs.mobile = "Mobile number is required.";
    if (!form.rera.trim()) errs.rera = "RERA number is required.";
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    upsertItem(
      "channelPartners",
      {
        ...(editing || {}),
        ...form,
        sourcingManager: editing?.sourcingManager || "Rohan Kapoor",
        leadsSubmitted: editing?.leadsSubmitted ?? 0,
        visitsCompleted: editing?.visitsCompleted ?? 0,
        bookingsDone: editing?.bookingsDone ?? 0,
        status: editing?.status || "Active",
        joinedDate: editing?.joinedDate || TODAY_ISO,
        activities: editing?.activities || [],
      },
      "CP"
    );
    toast.success(
      editing
        ? "Channel Partner company updated."
        : "Channel Partner company added (demo state)."
    );
    setModalOpen(false);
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
      align: "right",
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

  const totalLeads = channelPartners.reduce((s, c) => s + (c.leadsSubmitted || 0), 0);
  const totalBookings = channelPartners.reduce((s, c) => s + (c.bookingsDone || 0), 0);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Channel Partners"
        subtitle="Manage broker companies, RERA compliance, leads submitted, and performance."
        badge={`${channelPartners.length} Companies`}
        actions={
          <>
            <Button
              variant="secondary"
              onClick={() => {
                downloadCSV("CRM Software-channel-partners.csv", channelPartners);
                toast.success("Channel partners exported.");
              }}
            >
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </Button>
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              <span>Add Company</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="CP Companies" value={channelPartners.length} icon={Handshake} accent="blue" />
        <KpiCard
          label="Platinum Partners"
          value={channelPartners.filter((c) => c.category === "Platinum").length}
          icon={Award}
          accent="indigo"
        />
        <KpiCard label="Leads Submitted" value={totalLeads} icon={Users} accent="sky" />
        <KpiCard label="CP Bookings" value={totalBookings} icon={CalendarCheck} accent="emerald" />
      </div>

      <DataTable
        columns={columns}
        data={channelPartners}
        searchPlaceholder="Search company, owner, RERA, mobile, email..."
        searchKeys={["id", "name", "owner", "mobile", "email", "rera", "category"]}
        onRowClick={(row) => router.push(`/admin/crm/channel-partner/${row.id}`)}
      />

      {/* Add / Edit Company Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Channel Partner Company" : "Add Channel Partner Company"}
        subtitle="Frontend-only demo record — persisted in localStorage."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSave}>
              {editing ? "Save Changes" : "Add Company"}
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
      </Modal>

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
