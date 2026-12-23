"use client";

import { useState } from "react";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { PageHeader, Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormFields";
import { RotateCcw } from "lucide-react";

export default function GlobalSettingsPage() {
  const { toast } = useToast();
  const { resetDemoData } = useDemoData();
  const [form, setForm] = useState({
    platformName: "CRM Software",
    supportEmail: "support@crmsoftware.demo",
    trialDays: 14,
    defaultSeats: 10,
  });

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Global Settings">
      <div className="space-y-5 max-w-2xl">
        <PageHeader
          title="Global Settings"
          subtitle="Platform-wide defaults for new client organizations (frontend demo)."
        />

        <Card className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Global settings saved (demo preview).");
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <FormField label="Software Brand Name" className="sm:col-span-2">
              <Input value={form.platformName} onChange={(e) => setForm((p) => ({ ...p, platformName: e.target.value }))} />
            </FormField>
            <FormField label="Support Email" className="sm:col-span-2">
              <Input type="email" value={form.supportEmail} onChange={(e) => setForm((p) => ({ ...p, supportEmail: e.target.value }))} />
            </FormField>
            <FormField label="Default Trial Days">
              <Input type="number" value={form.trialDays} onChange={(e) => setForm((p) => ({ ...p, trialDays: e.target.value }))} />
            </FormField>
            <FormField label="Default Seat Quota">
              <Input type="number" value={form.defaultSeats} onChange={(e) => setForm((p) => ({ ...p, defaultSeats: e.target.value }))} />
            </FormField>
            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit">Save Global Settings</Button>
            </div>
          </form>
        </Card>

        <Card className="p-6 space-y-3">
          <h3 className="text-sm font-bold text-slate-900">Reset Platform Demo Data</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Restore all client companies, invoices, team members, audit logs, and CRM records back to initial defaults.
          </p>
          <Button
            variant="dangerSoft"
            onClick={() => {
              resetDemoData();
              toast.success("All platform & client demo data reset.");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </Button>
        </Card>
      </div>
    </SuperAdminLayout>
  );
}
