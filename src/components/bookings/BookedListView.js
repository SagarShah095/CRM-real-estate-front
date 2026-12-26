"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { formatINR, formatDate, downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { ProgressBar } from "@/components/ui/Charts";
import {
  CalendarCheck,
  FileSignature,
  Clock,
  IndianRupee,
  Plus,
  Download,
  Eye,
  Pencil,
} from "lucide-react";

export default function BookedListView() {
  const { toast } = useToast();
  const { bookings, projects, agents, channelPartners, upsertItem } = useDemoData();

  const [statusFilter, setStatusFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({
    customer: "",
    mobile: "",
    project: projects[0]?.name || "",
    unitNo: "",
    config: "3 BHK",
    value: 11500000,
    paid: 1000000,
    agent: agents[0]?.name || "",
    channelPartner: "Direct",
    status: "Token Verification",
  });

  const filtered = useMemo(
    () => (statusFilter ? bookings.filter((b) => b.status === statusFilter) : bookings),
    [bookings, statusFilter]
  );

  const totalValue = bookings.reduce((s, b) => s + (Number(b.value) || 0), 0);
  const totalPaid = bookings.reduce((s, b) => s + (Number(b.paid) || 0), 0);

  const openCreate = () => {
    setEditing(null);
    setForm({
      customer: "",
      mobile: "",
      project: projects[0]?.name || "",
      unitNo: "",
      config: "3 BHK",
      value: 11500000,
      paid: 1000000,
      agent: agents[0]?.name || "",
      channelPartner: "Direct",
      status: "Token Verification",
    });
    setModalOpen(true);
  };

  const openEdit = (b) => {
    setEditing(b);
    setForm({ ...b });
    setModalOpen(true);
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!form.customer.trim() || !form.unitNo.trim()) {
      toast.error("Customer name and unit number are required.");
      return;
    }
    upsertItem(
      "bookings",
      {
        ...(editing || {}),
        ...form,
        value: Number(form.value) || 0,
        paid: Number(form.paid) || 0,
        bookingDate: editing?.bookingDate || TODAY_ISO,
      },
      "BK-2026"
    );
    toast.success(editing ? "Booking updated." : "New booking added (demo only).");
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "Booking ID", sortable: true, render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "bookingDate", label: "Date", sortable: true, render: (r) => formatDate(r.bookingDate) },
    { key: "customer", label: "Customer", sortable: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.customer}</p><p className="text-[11px] text-slate-500">{r.mobile}</p></div> },
    { key: "project", label: "Project" },
    { key: "unitNo", label: "Unit", render: (r) => `${r.unitNo} (${r.config})` },
    { key: "value", label: "Booking Value", sortable: true, render: (r) => <span className="font-semibold text-slate-900">{formatINR(r.value)}</span> },
    { key: "paid", label: "Collected", render: (r) => <span className="text-emerald-700 font-medium">{formatINR(r.paid)}</span> },
    { key: "agent", label: "Agent" },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <RowActionMenu
          items={[
            { label: "View Details", icon: Eye, onClick: () => setSelected(r) },
            { label: "Edit Booking", icon: Pencil, onClick: () => openEdit(r) },
          ]}
        />
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Booked List"
        subtitle="Track confirmed bookings, agreement status, and collected booking value."
        badge="Bookings"
        actions={
          <>
            <Button variant="secondary" onClick={() => { downloadCSV("CRM Software-bookings.csv", filtered); toast.success("Bookings exported."); }}>
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </Button>
            <Button variant="primary" onClick={openCreate}>
              <Plus className="h-4 w-4" />
              <span>New Booking</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Total Bookings" value={bookings.length} icon={CalendarCheck} accent="blue" onClick={() => setStatusFilter("")} />
        <KpiCard label="Registered" value={bookings.filter((b) => b.status === "Registered").length} icon={FileSignature} accent="emerald" onClick={() => setStatusFilter("Registered")} />
        <KpiCard label="Pending Verification" value={bookings.filter((b) => b.status === "Token Verification" || b.status === "Agreement Pending").length} icon={Clock} accent="amber" onClick={() => setStatusFilter("Agreement Pending")} />
        <KpiCard label="Total Booking Value" value={formatINR(totalValue)} sublabel={`Collected: ${formatINR(totalPaid)}`} icon={IndianRupee} accent="indigo" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search booking ID, customer, unit, project..."
        onRowClick={(r) => setSelected(r)}
        toolbarRight={
          <Select
            placeholder="All Statuses"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            options={["Token Verification", "Agreement Pending", "Confirmed", "Registered"]}
            className="w-44"
          />
        }
      />

      <Drawer
        isOpen={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={`Booking ${selected?.id || ""}`}
        subtitle={`${selected?.customer || ""} · ${selected?.project || ""}`}
      >
        {selected && (
          <div className="space-y-5 text-xs">
            <StatusBadge label={selected.status} dot />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              {[
                ["Customer", selected.customer],
                ["Mobile", selected.mobile],
                ["Project", selected.project],
                ["Unit", `${selected.unitNo} (${selected.config})`],
                ["Booking Date", formatDate(selected.bookingDate)],
                ["Sales Agent", selected.agent],
                ["Channel Partner", selected.channelPartner],
                ["Agreement Value", formatINR(selected.value)],
                ["Collected", formatINR(selected.paid)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between gap-2 py-1 border-b border-slate-200/50 last:border-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
            <ProgressBar
              label="Collection Progress"
              value={selected.paid}
              max={selected.value}
              valueLabel={`${Math.round((selected.paid / (selected.value || 1)) * 100)}%`}
              color="bg-emerald-500"
            />
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? "Edit Booking" : "Create Booking (Demo)"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>{editing ? "Save Changes" : "Add Booking"}</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Customer Name" required><Input value={form.customer} onChange={(e) => setForm((p) => ({ ...p, customer: e.target.value }))} /></FormField>
          <FormField label="Mobile"><Input value={form.mobile} onChange={(e) => setForm((p) => ({ ...p, mobile: e.target.value }))} /></FormField>
          <FormField label="Project"><Select value={form.project} onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))} options={projects.map((p) => p.name)} /></FormField>
          <FormField label="Unit Number" required><Input value={form.unitNo} onChange={(e) => setForm((p) => ({ ...p, unitNo: e.target.value }))} placeholder="e.g. A-1204" /></FormField>
          <FormField label="Total Value (₹)"><Input type="number" value={form.value} onChange={(e) => setForm((p) => ({ ...p, value: e.target.value }))} /></FormField>
          <FormField label="Paid Amount (₹)"><Input type="number" value={form.paid} onChange={(e) => setForm((p) => ({ ...p, paid: e.target.value }))} /></FormField>
          <FormField label="Sales Agent"><Select value={form.agent} onChange={(e) => setForm((p) => ({ ...p, agent: e.target.value }))} options={agents.map((a) => a.name)} /></FormField>
          <FormField label="Channel Partner"><Select value={form.channelPartner} onChange={(e) => setForm((p) => ({ ...p, channelPartner: e.target.value }))} options={["Direct", ...channelPartners.map((c) => c.name)]} /></FormField>
          <FormField label="Status" className="sm:col-span-2"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Token Verification", "Agreement Pending", "Confirmed", "Registered"]} /></FormField>
        </form>
      </Modal>
    </div>
  );
}
