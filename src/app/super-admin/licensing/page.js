"use client";

import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { SAAS_MODULES } from "@/data/mockData";
import { PageHeader, Card } from "@/components/ui/Card";
import StatusBadge from "@/components/ui/Badge";
import { Check } from "lucide-react";

export default function LicensingPage() {
  const { toast } = useToast();
  const { tenants, upsertItem, addAuditLog } = useDemoData();

  const toggleModule = (tenant, mod) => {
    const current = tenant.modules || [];
    const has = current.includes(mod);
    const next = has ? current.filter((m) => m !== mod) : [...current, mod];
    upsertItem("tenants", { ...tenant, modules: next }, "TN");
    addAuditLog(
      "Vikram Rathore",
      has ? "Module Disabled" : "Module Enabled",
      `${tenant.companyName} — ${mod}`,
      "Medium"
    );
    toast.success(`${mod} ${has ? "disabled" : "enabled"} for ${tenant.companyName}.`);
  };

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Feature Licensing">
      <div className="space-y-5">
        <PageHeader
          title="Feature Licensing"
          subtitle="Enable or disable CRM Software modules per client company in real time (demo state)."
          badge={`${SAAS_MODULES.length} Modules`}
        />

        <Card className="overflow-hidden">
          <div className="table-scroll">
            <table className="w-full text-left border-collapse min-w-[920px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 sticky left-0 bg-slate-50 z-10">Client Company</th>
                  <th className="py-3 px-3">Plan</th>
                  {SAAS_MODULES.map((mod) => (
                    <th key={mod} className="py-3 px-2 text-center whitespace-nowrap">
                      {mod}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {tenants.map((t) => (
                  <tr key={t.id} className="hover:bg-blue-50/30">
                    <td className="py-3 px-4 font-semibold text-slate-900 sticky left-0 bg-white z-10 whitespace-nowrap">
                      {t.companyName}
                    </td>
                    <td className="py-3 px-3">
                      <StatusBadge label={t.plan} tone="indigo" />
                    </td>
                    {SAAS_MODULES.map((mod) => {
                      const enabled = (t.modules || []).includes(mod);
                      return (
                        <td key={mod} className="py-3 px-2 text-center">
                          <button
                            type="button"
                            onClick={() => toggleModule(t, mod)}
                            className={`h-6 w-6 rounded-lg inline-flex items-center justify-center border transition-all cursor-pointer ${
                              enabled
                                ? "bg-blue-600 border-blue-600 text-white"
                                : "bg-white border-slate-200 text-transparent hover:border-blue-300"
                            }`}
                            title={`${enabled ? "Disable" : "Enable"} ${mod}`}
                          >
                            <Check className="h-3.5 w-3.5 stroke-[3]" />
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </SuperAdminLayout>
  );
}
