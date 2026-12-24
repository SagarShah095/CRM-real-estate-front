"use client";

import { useState } from "react";
import SuperAdminLayout from "@/components/super-admin/SuperAdminLayout";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { API_BASE_URL } from "@/config/api.config";
import { PageHeader, Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import { FormField, Input } from "@/components/ui/FormFields";
import { RefreshCw } from "lucide-react";

export default function GlobalSettingsPage() {
  const { toast } = useToast();
  const { refreshFromApi, apiStatus, lastSyncedAt } = useDemoData();
  const [form, setForm] = useState({
    platformName: "CRM Software",
    supportEmail: "",
    trialDays: 14,
    defaultSeats: 10,
  });

  return (
    <SuperAdminLayout breadcrumb="Super Admin > Global Settings">
      <div className="space-y-5 max-w-2xl">
        <PageHeader
          title="Global Settings"
          subtitle="Platform-wide defaults and live API connection status."
        />

        <Card className="p-6">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Global settings saved locally.");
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
          <h3 className="text-sm font-bold text-slate-900">Backend API Connection</h3>
          <p className="text-xs text-slate-600 font-mono">{API_BASE_URL}</p>
          <p className="text-xs text-slate-500">
            Status: <strong className="capitalize text-slate-800">{apiStatus}</strong>
            {lastSyncedAt ? ` · Last synced ${lastSyncedAt}` : ""}
          </p>
          <Button
            variant="primary"
            onClick={() => {
              refreshFromApi();
              toast.info("Refreshing live tenants from backend API...");
            }}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${apiStatus === "syncing" ? "animate-spin" : ""}`} />
            <span>Sync Live Data</span>
          </Button>
        </Card>
      </div>
    </SuperAdminLayout>
  );
}
