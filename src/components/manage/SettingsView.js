"use client";

import { useState } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { COMPANY_INFO } from "@/data/mockData";
import { PageHeader, Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Tabs from "@/components/ui/Tabs";
import { FormField, Input } from "@/components/ui/FormFields";
import { Building2, Bell, Sliders, RotateCcw } from "lucide-react";

export default function SettingsView() {
  const { toast } = useToast();
  const { resetDemoData } = useDemoData();
  const [tab, setTab] = useState("company");
  const [company, setCompany] = useState({ ...COMPANY_INFO });
  const [prefs, setPrefs] = useState({
    emailAlerts: true,
    smsReminders: true,
    whatsappAlerts: false,
    autoAssignLeads: true,
    compactTables: false,
  });

  const togglePref = (key) => setPrefs((p) => ({ ...p, [key]: !p[key] }));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings"
        subtitle="Manage company details, notification preferences, and demo workspace data."
      />

      <Tabs
        activeTab={tab}
        onChange={setTab}
        tabs={[
          { id: "company", label: "Company Profile", icon: Building2 },
          { id: "notifications", label: "Notifications", icon: Bell },
          { id: "preferences", label: "Preferences & Demo Data", icon: Sliders },
        ]}
      />

      {tab === "company" && (
        <Card className="p-5 sm:p-6 max-w-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              toast.success("Company settings saved (demo preview).");
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <FormField label="Company Name" className="sm:col-span-2">
              <Input value={company.name} onChange={(e) => setCompany((p) => ({ ...p, name: e.target.value }))} />
            </FormField>
            <FormField label="RERA Registration">
              <Input value={company.rera} onChange={(e) => setCompany((p) => ({ ...p, rera: e.target.value }))} />
            </FormField>
            <FormField label="City">
              <Input value={company.city} onChange={(e) => setCompany((p) => ({ ...p, city: e.target.value }))} />
            </FormField>
            <FormField label="Support Email">
              <Input type="email" value={company.email} onChange={(e) => setCompany((p) => ({ ...p, email: e.target.value }))} />
            </FormField>
            <FormField label="Phone">
              <Input value={company.phone} onChange={(e) => setCompany((p) => ({ ...p, phone: e.target.value }))} />
            </FormField>
            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit">Save Company Profile</Button>
            </div>
          </form>
        </Card>
      )}

      {tab === "notifications" && (
        <Card className="p-5 sm:p-6 max-w-2xl divide-y divide-slate-100">
          {[
            ["emailAlerts", "Email Alerts", "Receive daily lead summaries and task reminders by email."],
            ["smsReminders", "SMS Site Visit Reminders", "Send automated visit reminders before scheduled time."],
            ["whatsappAlerts", "WhatsApp Notifications", "Toggle simulated WhatsApp lead alert channel."],
            ["autoAssignLeads", "Auto-Assign Fresh Leads", "Round-robin distribute unassigned inquiries across Pre-Sales."],
          ].map(([key, title, desc]) => (
            <div key={key} className="py-4 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-bold text-slate-900">{title}</p>
                <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  togglePref(key);
                  toast.info(`${title} updated (demo preference).`);
                }}
                className={`w-11 h-6 rounded-full transition-colors p-0.5 shrink-0 cursor-pointer ${
                  prefs[key] ? "bg-blue-600" : "bg-slate-200"
                }`}
              >
                <span
                  className={`block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    prefs[key] ? "translate-x-5" : "translate-x-0"
                  }`}
                />
              </button>
            </div>
          ))}
        </Card>
      )}

      {tab === "preferences" && (
        <Card className="p-5 sm:p-6 max-w-2xl space-y-4">
          <div>
            <h3 className="text-sm font-bold text-slate-900">Reset Local Demo Data</h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              This frontend-only application persists your demo leads, tasks, site visits,
              channel partners, bookings, campaigns, accounts, and tickets in browser{" "}
              <code className="bg-slate-100 px-1.5 py-0.5 rounded font-mono text-[11px]">
                localStorage
              </code>
              . Resetting restores the original CRM Software sample dataset.
            </p>
          </div>
          <Button
            variant="dangerSoft"
            onClick={() => {
              resetDemoData();
              toast.success("All CRM Software demo data restored to defaults.");
            }}
          >
            <RotateCcw className="h-3.5 w-3.5" />
            <span>Reset Demo Data</span>
          </Button>
        </Card>
      )}
    </div>
  );
}
