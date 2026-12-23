"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { formatINR, formatINRFull, formatDate, downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select } from "@/components/ui/FormFields";
import { IndianRupee, CheckCircle2, Clock, AlertCircle, Plus, Download } from "lucide-react";

export default function PaymentsView() {
  const { toast } = useToast();
  const { payments, bookings, upsertItem } = useDemoData();
  const [statusFilter, setStatusFilter] = useState("");
  const [modeFilter, setModeFilter] = useState("");
  const [selected, setSelected] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({
    bookingId: bookings[0]?.id || "",
    amount: 500000,
    mode: "RTGS",
    reference: "",
    milestone: "Installment",
    status: "Cleared",
  });

  const filtered = useMemo(() => {
    return payments.filter((p) => {
      if (statusFilter && p.status !== statusFilter) return false;
      if (modeFilter && p.mode !== modeFilter) return false;
      return true;
    });
  }, [payments, statusFilter, modeFilter]);

  const clearedSum = payments
    .filter((p) => p.status === "Cleared")
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);
  const pendingSum = payments
    .filter((p) => p.status === "Pending Clearance" || p.status === "Under Review")
    .reduce((s, p) => s + (Number(p.amount) || 0), 0);

  const handleSave = (e) => {
    e.preventDefault();
    const b = bookings.find((x) => x.id === form.bookingId);
    upsertItem(
      "payments",
      {
        ...form,
        date: TODAY_ISO,
        amount: Number(form.amount) || 0,
        customer: b?.customer || "Customer",
        project: b?.project || "Crest Residency",
        unitNo: b?.unitNo || "—",
        reference: form.reference || `DEMO-${Date.now().toString().slice(-6)}`,
      },
      "PAY"
    );
    toast.success("Demo payment record added (no real payment processed).");
    setModalOpen(false);
  };

  const columns = [
    { key: "id", label: "Receipt ID", render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "date", label: "Date", sortable: true, render: (r) => formatDate(r.date) },
    { key: "bookingId", label: "Booking ID", render: (r) => <span className="font-mono text-xs">{r.bookingId}</span> },
    { key: "customer", label: "Customer", sortable: true, render: (r) => <div><p className="font-semibold text-slate-900">{r.customer}</p><p className="text-[11px] text-slate-500">{r.project} · {r.unitNo}</p></div> },
    { key: "milestone", label: "Milestone" },
    { key: "amount", label: "Amount", sortable: true, render: (r) => <span className="font-bold text-slate-900">{formatINR(r.amount)}</span> },
    { key: "mode", label: "Mode", render: (r) => <StatusBadge label={r.mode} tone="sky" /> },
    { key: "reference", label: "Reference", render: (r) => <span className="font-mono text-[11px] text-slate-600">{r.reference}</span> },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Received Payments"
        subtitle="Track customer receipts and payment statuses (demo records only — no live payment gateway)."
        badge="Bookings"
        actions={
          <>
            <Button variant="secondary" onClick={() => { downloadCSV("CRM Software-payments.csv", filtered); toast.success("Payments exported."); }}>
              <Download className="h-3.5 w-3.5" />
              <span>Export</span>
            </Button>
            <Button variant="primary" onClick={() => setModalOpen(true)}>
              <Plus className="h-4 w-4" />
              <span>Log Receipt (Demo)</span>
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <KpiCard label="Cleared Amount" value={formatINR(clearedSum)} icon={CheckCircle2} accent="emerald" />
        <KpiCard label="Pending / Review" value={formatINR(pendingSum)} icon={Clock} accent="amber" />
        <KpiCard label="Total Receipts" value={payments.length} icon={IndianRupee} accent="blue" />
        <KpiCard label="Failed Records" value={payments.filter((p) => p.status === "Failed").length} icon={AlertCircle} accent="rose" />
      </div>

      <DataTable
        columns={columns}
        data={filtered}
        searchPlaceholder="Search receipt ID, customer, reference, booking..."
        onRowClick={(r) => setSelected(r)}
        toolbarRight={
          <div className="flex items-center gap-2">
            <Select placeholder="All Modes" value={modeFilter} onChange={(e) => setModeFilter(e.target.value)} options={["RTGS", "NEFT", "UPI", "Cheque"]} className="w-32" />
            <Select placeholder="All Statuses" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={["Cleared", "Pending Clearance", "Under Review", "Failed"]} className="w-40" />
          </div>
        }
      />

      <Drawer isOpen={Boolean(selected)} onClose={() => setSelected(null)} title={`Receipt ${selected?.id || ""}`} subtitle="Simulated frontend receipt record">
        {selected && (
          <div className="space-y-4 text-xs">
            <StatusBadge label={selected.status} dot />
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2.5">
              {[
                ["Amount Received", formatINRFull(selected.amount)],
                ["Booking ID", selected.bookingId],
                ["Customer", selected.customer],
                ["Project / Unit", `${selected.project} · ${selected.unitNo}`],
                ["Milestone", selected.milestone],
                ["Payment Mode", selected.mode],
                ["Reference No.", selected.reference],
                ["Date", formatDate(selected.date)],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-1 border-b border-slate-200/50 last:border-0">
                  <span className="text-slate-500">{k}</span>
                  <span className="font-semibold text-slate-900">{v}</span>
                </div>
              ))}
            </div>
            <p className="text-[11px] text-slate-400">
              Note: Payment records are simulated in local frontend state. No real transactions occur.
            </p>
          </div>
        )}
      </Drawer>

      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Log Demo Payment Receipt"
        subtitle="Frontend-only record — does not process any real payment."
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSave}>Save Receipt</Button>
          </>
        }
      >
        <form onSubmit={handleSave} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <FormField label="Booking">
            <Select value={form.bookingId} onChange={(e) => setForm((p) => ({ ...p, bookingId: e.target.value }))} options={bookings.map((b) => ({ value: b.id, label: `${b.id} — ${b.customer}` }))} />
          </FormField>
          <FormField label="Amount (₹)"><Input type="number" value={form.amount} onChange={(e) => setForm((p) => ({ ...p, amount: e.target.value }))} /></FormField>
          <FormField label="Mode"><Select value={form.mode} onChange={(e) => setForm((p) => ({ ...p, mode: e.target.value }))} options={["RTGS", "NEFT", "UPI", "Cheque"]} /></FormField>
          <FormField label="Status"><Select value={form.status} onChange={(e) => setForm((p) => ({ ...p, status: e.target.value }))} options={["Cleared", "Pending Clearance", "Under Review", "Failed"]} /></FormField>
          <FormField label="Milestone"><Input value={form.milestone} onChange={(e) => setForm((p) => ({ ...p, milestone: e.target.value }))} /></FormField>
          <FormField label="Reference No."><Input value={form.reference} onChange={(e) => setForm((p) => ({ ...p, reference: e.target.value }))} placeholder="Auto-generated if blank" /></FormField>
        </form>
      </Modal>
    </div>
  );
}
