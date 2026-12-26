"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/context/ToastContext";
import { formatINR } from "@/utils/formatters";
import { PageHeader, Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import { BarChart, DonutChart } from "@/components/ui/Charts";
import {
  TrendingUp,
  Building2,
  Users,
  LifeBuoy,
  Plus,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";

export default function SuperAdminDashboardPage() {
  const router = useRouter();
  const { toast } = useToast();
  const { switchDemoPortal } = useAuth();
  const { tenants, tickets, auditLogs, addAuditLog } = useDemoData();

  const activeTenants = tenants.filter((t) => t.status === "Active");
  const totalMrr = tenants
    .filter((t) => t.status === "Active")
    .reduce((s, t) => s + (Number(t.mrr) || 0), 0);
  const totalSeats = tenants.reduce((s, t) => s + (Number(t.usedSeats) || 0), 0);
  const openTickets = tickets.filter((t) => t.status !== "Solved").length;

  const planMix = [
    { label: "Enterprise", value: tenants.filter((t) => t.plan === "Enterprise").length, color: "#2563eb" },
    { label: "Pro", value: tenants.filter((t) => t.plan === "Pro").length, color: "#6366f1" },
    { label: "Basic", value: tenants.filter((t) => t.plan === "Basic").length, color: "#0ea5e9" },
  ].filter((x) => x.value > 0);

  const growthData = [
    { label: "Jul", value: 4, secondary: 1 },
    { label: "Aug", value: 5, secondary: 1 },
    { label: "Sep", value: 5, secondary: 0 },
    { label: "Oct", value: 6, secondary: 1 },
    { label: "Nov", value: 6, secondary: 0 },
    { label: "Dec", value: tenants.length, secondary: 1 },
  ];

  const watchlist = [...tenants].sort((a, b) => b.inactiveDays - a.inactiveDays).slice(0, 5);

  const openClientWorkspace = (companyName) => {
    addAuditLog("Vikram Rathore", "Opened Client Portal", companyName, "Low");
    const dest = switchDemoPortal("client", companyName);
    toast.info(`Viewing ${companyName} workspace (demo).`);
    router.push(dest);
  };

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Command Center">
      <div className="space-y-6">
        <PageHeader
          title="Command Center"
          subtitle="Monitor client companies, monthly recurring revenue, seats, and platform health."
          badge="CRM Software HQ"
          actions={
            <>
              <Link href="/super-admin/tenants">
                <Button variant="secondary">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>Manage Clients</span>
                </Button>
              </Link>
              <Link href="/super-admin/tenants?action=new">
                <Button variant="primary">
                  <Plus className="h-4 w-4" />
                  <span>Add Client Company</span>
                </Button>
              </Link>
            </>
          }
        />

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <KpiCard label="Monthly Revenue (MRR)" value={formatINR(totalMrr)} trend="+14.2%" icon={TrendingUp} accent="emerald" href="/super-admin/billing" />
          <KpiCard label="Active Clients" value={activeTenants.length} sublabel={`${tenants.length} total companies`} icon={Building2} accent="blue" href="/super-admin/tenants" />
          <KpiCard label="Active Client Users" value={totalSeats} sublabel="Licensed seats in use" icon={Users} accent="indigo" href="/super-admin/licensing" />
          <KpiCard label="Open Client Tickets" value={openTickets} sublabel="From Support Portal" icon={LifeBuoy} accent="amber" href="/super-admin/support" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <Card className="lg:col-span-8 p-5">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">Client Growth vs Inactive</h2>
                <p className="text-xs text-slate-500">Rolling 6-month platform adoption</p>
              </div>
            </div>
            <BarChart
              data={growthData}
              height={220}
              barColor="#2563eb"
              secondaryColor="#cbd5e1"
              showSecondary
              primaryLabel="Total Clients"
              secondaryLabel="Suspended / Churned"
            />
          </Card>

          <Card className="lg:col-span-4 p-5">
            <div className="pb-3 border-b border-slate-100 mb-3">
              <h2 className="text-sm font-bold text-slate-900">Plan Distribution</h2>
              <p className="text-xs text-slate-500">By subscription tier</p>
            </div>
            <DonutChart data={planMix} centerLabel="Clients" centerValue={tenants.length} />
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Client Health Watchlist */}
          <Card className="lg:col-span-8 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Client Health Watchlist</h2>
              <Link href="/super-admin/tenants" className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline">
                View all <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
            <div className="table-scroll">
              <table className="w-full text-left border-collapse min-w-[560px]">
                <thead>
                  <tr className="border-b border-slate-100 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    <th className="py-2.5 pr-4">Company</th>
                    <th className="py-2.5 px-3">Plan</th>
                    <th className="py-2.5 px-3">Seats</th>
                    <th className="py-2.5 px-3">Inactive</th>
                    <th className="py-2.5 px-3">Status</th>
                    <th className="py-2.5 pl-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {watchlist.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/70">
                      <td className="py-3 pr-4">
                        <p className="font-semibold text-slate-900">{t.companyName}</p>
                        <p className="text-[11px] text-slate-500">{t.email}</p>
                      </td>
                      <td className="py-3 px-3"><StatusBadge label={t.plan} tone="indigo" /></td>
                      <td className="py-3 px-3 text-slate-600">{t.usedSeats}/{t.seats}</td>
                      <td className={`py-3 px-3 font-semibold ${t.inactiveDays >= 7 ? "text-rose-600" : "text-slate-600"}`}>
                        {t.inactiveDays === 0 ? "Active today" : `${t.inactiveDays} days`}
                      </td>
                      <td className="py-3 px-3"><StatusBadge label={t.status} dot /></td>
                      <td className="py-3 pl-3 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <Button
                            variant="ghost"
                            size="xs"
                            onClick={() => {
                              addAuditLog("Vikram Rathore", "Health Check Sent", t.companyName, "Low");
                              toast.success(`Health check queued for ${t.companyName}.`);
                            }}
                          >
                            Health Check
                          </Button>
                          <Button
                            variant="soft"
                            size="xs"
                            onClick={() => openClientWorkspace(t.companyName)}
                          >
                            <ExternalLink className="h-3 w-3" />
                            Open
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          {/* Recent Audit Activity */}
          <Card className="lg:col-span-4 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-slate-900">Platform Activity</h2>
              <Link href="/super-admin/security" className="text-xs font-semibold text-blue-600 hover:underline">
                Audit Log
              </Link>
            </div>
            <div className="space-y-3">
              {auditLogs.slice(0, 5).map((log) => (
                <div key={log.id} className="flex items-start gap-3 p-2.5 rounded-xl bg-slate-50/70 border border-slate-100">
                  <div className="h-8 w-8 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <ShieldCheck className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 text-xs">
                    <p className="font-semibold text-slate-900 truncate">{log.action}</p>
                    <p className="text-[11px] text-slate-500 truncate">{log.target}</p>
                    <p className="text-[10px] text-slate-400 mt-0.5">{log.actor} · {log.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </SuperAdminLayout>
  );
}
