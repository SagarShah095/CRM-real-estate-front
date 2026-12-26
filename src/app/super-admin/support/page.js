"use client";

import { useState } from "react";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { formatDate } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { LifeBuoy, Clock, CheckCircle2, AlertTriangle, Eye } from "lucide-react";

export default function SuperAdminSupportPage() {
  const { toast } = useToast();
  const { tickets, upsertItem, addAuditLog } = useDemoData();
  const [selected, setSelected] = useState(null);

  const columns = [
    { key: "id", label: "Ticket ID", render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "subject", label: "Subject", render: (r) => <div><p className="font-semibold text-slate-900">{r.subject}</p><p className="text-[11px] text-slate-500">{r.name} · {r.email}</p></div> },
    { key: "requestType", label: "Type" },
    { key: "priority", label: "Priority", render: (r) => <StatusBadge label={r.priority} /> },
    { key: "createdDate", label: "Created", sortable: true, render: (r) => formatDate(r.createdDate) },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <Button variant="ghost" size="xs" onClick={(e) => { e.stopPropagation(); setSelected(r); }}>
          <Eye className="h-3.5 w-3.5" />
          Manage
        </Button>
      ),
    },
  ];

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Client Support">
      <div className="space-y-5">
        <PageHeader
          title="Client Support Queue"
          subtitle="Respond to and resolve tickets submitted by client companies inside CRM Software."
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Total Tickets" value={tickets.length} icon={LifeBuoy} accent="blue" />
          <KpiCard label="Open / Active" value={tickets.filter((t) => t.status !== "Solved").length} icon={Clock} accent="amber" />
          <KpiCard label="High Priority" value={tickets.filter((t) => t.priority === "High").length} icon={AlertTriangle} accent="rose" />
          <KpiCard label="Solved" value={tickets.filter((t) => t.status === "Solved").length} icon={CheckCircle2} accent="emerald" />
        </div>

        <DataTable columns={columns} data={tickets} searchPlaceholder="Search ticket ID, client, subject..." onRowClick={(r) => setSelected(r)} />

        <Drawer
          isOpen={Boolean(selected)}
          onClose={() => setSelected(null)}
          title={`Ticket ${selected?.id || ""}`}
          subtitle={selected?.subject}
          footer={
            selected && selected.status !== "Solved" ? (
              <Button
                variant="success"
                size="sm"
                onClick={() => {
                  if (!selected?.id) return;
                  upsertItem("tickets", { ...selected, status: "Solved" }, "TKT");
                  addAuditLog("Vikram Rathore", "Ticket Solved", selected?.id, "Low");
                  setSelected(null);
                  toast.success(`Ticket ${selected?.id} resolved.`);
                }}
              >
                Mark as Solved
              </Button>
            ) : null
          }
        >
          {selected && (
            <div className="space-y-4 text-xs">
              <div className="flex gap-2">
                <StatusBadge label={selected.status} dot />
                <StatusBadge label={selected.priority} />
              </div>
              <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
                <p><strong>Client User:</strong> {selected.name}</p>
                <p><strong>Email:</strong> {selected.email}</p>
                <p><strong>Phone:</strong> {selected.phone}</p>
                <p><strong>Category:</strong> {selected.requestType}</p>
              </div>
              <p className="text-slate-700 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
                {selected.description}
              </p>
            </div>
          )}
        </Drawer>
      </div>
    </SuperAdminLayout>
  );
}
