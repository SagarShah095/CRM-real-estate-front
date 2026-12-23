"use client";

import { useState, useMemo } from "react";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { formatINR, formatDate, downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable, { RowActionMenu } from "@/components/ui/DataTable";
import { Select } from "@/components/ui/FormFields";
import { CreditCard, CheckCircle2, Clock, AlertCircle, Download, Check } from "lucide-react";

export default function BillingPage() {
  const { toast } = useToast();
  const { invoices, upsertItem, addAuditLog } = useDemoData();
  const [statusFilter, setStatusFilter] = useState("");

  const filtered = useMemo(
    () => (statusFilter ? invoices.filter((i) => i.status === statusFilter) : invoices),
    [invoices, statusFilter]
  );

  const collected = invoices.filter((i) => i.status === "Cleared").reduce((s, i) => s + i.amount, 0);
  const pending = invoices.filter((i) => i.status === "Pending").reduce((s, i) => s + i.amount, 0);
  const overdue = invoices.filter((i) => i.status === "Overdue").reduce((s, i) => s + i.amount, 0);

  const columns = [
    { key: "id", label: "Invoice ID", render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "tenant", label: "Client Company", sortable: true, render: (r) => <span className="font-semibold text-slate-900">{r.tenant}</span> },
    { key: "plan", label: "Plan", render: (r) => <StatusBadge label={r.plan} tone="indigo" /> },
    { key: "amount", label: "Amount", sortable: true, render: (r) => <span className="font-bold text-slate-900">{formatINR(r.amount)}</span> },
    { key: "date", label: "Issued", render: (r) => formatDate(r.date) },
    { key: "dueDate", label: "Due Date", render: (r) => formatDate(r.dueDate) },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) =>
        r.status !== "Cleared" ? (
          <RowActionMenu
            items={[
              {
                label: "Mark Paid (Demo)",
                icon: Check,
                onClick: () => {
                  upsertItem("invoices", { ...r, status: "Cleared" }, "INV");
                  addAuditLog("Vikram Rathore", "Invoice Marked Paid", `${r.id} — ${r.tenant}`, "Low");
                  toast.success(`Invoice ${r.id} marked Cleared.`);
                },
              },
            ]}
          />
        ) : (
          <span className="text-[11px] text-slate-400">Settled</span>
        ),
    },
  ];

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Billing & Invoices">
      <div className="space-y-5">
        <PageHeader
          title="Billing & Invoices"
          subtitle="Track client subscriptions and invoices (demo records only — no live payment processing)."
          actions={
            <Button variant="secondary" onClick={() => { downloadCSV("crm-software-invoices.csv", filtered); toast.success("Invoices exported."); }}>
              <Download className="h-3.5 w-3.5" />
              <span>Export CSV</span>
            </Button>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Total Invoices" value={invoices.length} icon={CreditCard} accent="blue" />
          <KpiCard label="Collected" value={formatINR(collected)} icon={CheckCircle2} accent="emerald" />
          <KpiCard label="Pending" value={formatINR(pending)} icon={Clock} accent="amber" />
          <KpiCard label="Overdue" value={formatINR(overdue)} icon={AlertCircle} accent="rose" />
        </div>

        <DataTable
          columns={columns}
          data={filtered}
          searchPlaceholder="Search invoice ID, client company..."
          toolbarRight={
            <Select placeholder="All Statuses" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} options={["Cleared", "Pending", "Overdue"]} className="w-36" />
          }
        />
      </div>
    </SuperAdminLayout>
  );
}
