"use client";

import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { downloadCSV } from "@/utils/formatters";
import { PageHeader, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import { ShieldCheck, Activity, AlertTriangle, Download } from "lucide-react";

export default function SecurityAuditPage() {
  const { toast } = useToast();
  const { auditLogs } = useDemoData();

  const columns = [
    { key: "id", label: "Event ID", render: (r) => <span className="font-mono text-xs text-blue-600 font-semibold">{r.id}</span> },
    { key: "timestamp", label: "Timestamp", sortable: true },
    { key: "actor", label: "Actor" },
    { key: "action", label: "Action", render: (r) => <span className="font-semibold text-slate-900">{r.action}</span> },
    { key: "target", label: "Target" },
    { key: "severity", label: "Severity", render: (r) => <StatusBadge label={r.severity} dot /> },
  ];

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Security & Audit">
      <div className="space-y-5">
        <PageHeader
          title="Security & Audit Log"
          subtitle="Track administrative actions, plan changes, module toggles, and client portal access."
          actions={
            <Button variant="secondary" onClick={() => { downloadCSV("crm-software-audit-log.csv", auditLogs); toast.success("Audit log exported."); }}>
              <Download className="h-3.5 w-3.5" />
              <span>Export Logs</span>
            </Button>
          }
        />

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <KpiCard label="Total Audit Events" value={auditLogs.length} icon={Activity} accent="blue" />
          <KpiCard label="High Severity" value={auditLogs.filter((l) => l.severity === "High").length} icon={AlertTriangle} accent="rose" />
          <KpiCard label="Security Posture" value="Strong" sublabel="Demo policy preview" icon={ShieldCheck} accent="emerald" />
        </div>

        <DataTable columns={columns} data={auditLogs} searchPlaceholder="Search actor, action, target..." />
      </div>
    </SuperAdminLayout>
  );
}
