"use client";

import { useState, useRef } from "react";
import Link from "next/link";
import { useDemoData } from "@/context/DemoDataContext";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/context/ToastContext";
import { ACADEMY_ARTICLES, TODAY_ISO } from "@/data/mockData";
import { formatDate } from "@/utils/formatters";
import { PageHeader, Card, KpiCard } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import DataTable from "@/components/ui/DataTable";
import Drawer from "@/components/ui/Drawer";
import { FormField, Input, Select, Textarea, SearchInput } from "@/components/ui/FormFields";
import {
  LifeBuoy,
  PlusCircle,
  TicketCheck,
  CheckCircle2,
  PhoneCall,
  BookOpen,
  User,
  Upload,
  X,
  Paperclip,
  CalendarDays,
  ArrowRight,
  Eye,
} from "lucide-react";

const SUPPORT_NAV = [
  { id: "dashboard", label: "Dashboard", href: "/admin/support", icon: LifeBuoy },
  { id: "create", label: "Create Ticket", href: "/admin/support/create", icon: PlusCircle },
  { id: "tickets", label: "My Tickets", href: "/admin/support/tickets", icon: TicketCheck },
  { id: "solved", label: "Solved", href: "/admin/support/solved", icon: CheckCircle2 },
  { id: "book-call", label: "Book a Call", href: "/admin/support/book-call", icon: PhoneCall },
  { id: "academy", label: "CRM Academy", href: "/admin/support/academy", icon: BookOpen },
  { id: "profile", label: "Profile", href: "/admin/support/profile", icon: User },
];

export default function SupportPortalView({ section = "dashboard" }) {
  const { toast } = useToast();
  const { user, updateDemoUser } = useAuth();
  const { tickets, upsertItem } = useDemoData();

  // Ticket creation form state
  const fileRef = useRef(null);
  const [ticketForm, setTicketForm] = useState({
    name: user?.name || "Aarav Mehta",
    phone: "+91 98201 11001",
    email: user?.email || "admin@CRM Software.demo",
    subject: "",
    requestType: "Technical Support",
    priority: "Medium",
    description: "",
  });
  const [attachments, setAttachments] = useState([]);
  const [ticketErrors, setTicketErrors] = useState({});
  const [ticketSubmitted, setTicketSubmitted] = useState(null);

  // Selected ticket drawer
  const [selectedTicket, setSelectedTicket] = useState(null);

  // Book a call state
  const [callForm, setCallForm] = useState({
    date: TODAY_ISO,
    slot: "11:00 AM",
    topic: "CRM Workflow Walkthrough",
    notes: "",
  });
  const [callBooked, setCallBooked] = useState(false);

  // Academy search & reader
  const [academyQuery, setAcademyQuery] = useState("");
  const [selectedArticle, setSelectedArticle] = useState(null);

  // Profile editor state
  const [profileForm, setProfileForm] = useState({
    name: user?.name || "Aarav Mehta",
    email: user?.email || "admin@CRM Software.demo",
    designation: user?.designation || "Sales Director",
    company: user?.company || "CRM Software",
    phone: "+91 98201 11001",
  });

  const handleFilePick = (e) => {
    const files = Array.from(e.target.files || []);
    const mapped = files.map((f) => ({
      name: f.name,
      size: `${Math.max(1, Math.round(f.size / 1024))} KB`,
    }));
    setAttachments((prev) => [...prev, ...mapped]);
    if (fileRef.current) fileRef.current.value = "";
  };

  const handleCreateTicket = (e) => {
    e.preventDefault();
    const errs = {};
    if (!ticketForm.name.trim()) errs.name = "Your name is required.";
    if (!ticketForm.phone.trim()) errs.phone = "Phone number is required.";
    if (!ticketForm.email.trim()) errs.email = "Email is required.";
    if (!ticketForm.subject.trim()) errs.subject = "Subject is required.";
    if (!ticketForm.description.trim()) errs.description = "Please describe your issue.";
    setTicketErrors(errs);
    if (Object.keys(errs).length > 0) return;

    const newId = `TKT-${Math.floor(7900 + Math.random() * 999)}`;
    upsertItem(
      "tickets",
      {
        id: newId,
        ...ticketForm,
        attachments,
        createdDate: TODAY_ISO,
        status: "Open",
      },
      "TKT"
    );
    setTicketSubmitted(newId);
    toast.success(`Ticket ${newId} created (demo state).`);
    setTicketForm((p) => ({ ...p, subject: "", description: "" }));
    setAttachments([]);
  };

  const openTickets = tickets.filter((t) => t.status !== "Solved");
  const solvedTickets = tickets.filter((t) => t.status === "Solved");

  const ticketColumns = [
    { key: "id", label: "Ticket ID", render: (r) => <span className="font-mono font-semibold text-blue-600">{r.id}</span> },
    { key: "subject", label: "Subject", sortable: true, render: (r) => <span className="font-medium text-slate-900">{r.subject}</span> },
    { key: "requestType", label: "Request Type" },
    { key: "priority", label: "Priority", render: (r) => <StatusBadge label={r.priority} /> },
    { key: "createdDate", label: "Created Date", sortable: true, render: (r) => formatDate(r.createdDate) },
    { key: "status", label: "Status", render: (r) => <StatusBadge label={r.status} dot /> },
    {
      key: "action",
      label: "Action",
      align: "right",
      render: (r) => (
        <Button
          variant="ghost"
          size="xs"
          onClick={(e) => {
            e.stopPropagation();
            setSelectedTicket(r);
          }}
        >
          <Eye className="h-3.5 w-3.5" />
          View
        </Button>
      ),
    },
  ];

  const filteredArticles = ACADEMY_ARTICLES.filter((a) => {
    const q = academyQuery.trim().toLowerCase();
    if (!q) return true;
    return (
      a.title.toLowerCase().includes(q) ||
      a.category.toLowerCase().includes(q) ||
      a.summary.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="CRM Software Support Portal"
        subtitle="Get help, submit tickets, schedule onboarding calls, and explore CRM Academy."
        badge="Support"
      />

      {/* Support Navigation Strip */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle p-1.5 flex items-center gap-1 overflow-x-auto">
        {SUPPORT_NAV.map((item) => {
          const Icon = item.icon;
          const active = section === item.id;
          return (
            <Link
              key={item.id}
              href={item.href}
              className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                active
                  ? "bg-blue-600 text-white shadow-xs"
                  : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>

      {/* DASHBOARD */}
      {section === "dashboard" && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <KpiCard label="Total Tickets" value={tickets.length} icon={TicketCheck} accent="blue" href="/admin/support/tickets" />
            <KpiCard label="Open / In Progress" value={openTickets.length} icon={LifeBuoy} accent="amber" href="/admin/support/tickets" />
            <KpiCard label="Solved Tickets" value={solvedTickets.length} icon={CheckCircle2} accent="emerald" href="/admin/support/solved" />
            <KpiCard label="Academy Guides" value={ACADEMY_ARTICLES.length} icon={BookOpen} accent="indigo" href="/admin/support/academy" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { title: "Create a Ticket", desc: "Report bugs, request features, or ask configuration questions.", href: "/admin/support/create", cta: "New Ticket", icon: PlusCircle },
              { title: "Book a Support Call", desc: "Pick a convenient slot with our CRM Software onboarding specialists.", href: "/admin/support/book-call", cta: "Schedule Call", icon: PhoneCall },
              { title: "CRM Academy", desc: "Quick guides and tutorials for sales teams and admins.", href: "/admin/support/academy", cta: "Browse Guides", icon: BookOpen },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.title} href={card.href}>
                  <Card className="p-5 h-full flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors">
                    <div className="space-y-2">
                      <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                        <Icon className="h-5 w-5" />
                      </div>
                      <h3 className="text-sm font-bold text-slate-900">{card.title}</h3>
                      <p className="text-xs text-slate-500 leading-relaxed">{card.desc}</p>
                    </div>
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600">
                      {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>
      )}

      {/* CREATE TICKET */}
      {section === "create" && (
        <Card className="p-5 sm:p-6 max-w-3xl">
          <h2 className="text-base font-bold text-slate-900">Create Support Ticket</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Simulated frontend form — ticket is saved locally in your browser.
          </p>

          {ticketSubmitted && (
            <div className="mb-5 p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-xs text-emerald-900 font-medium">
                <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
                <span>
                  Ticket <strong className="font-mono">{ticketSubmitted}</strong> submitted successfully (demo state).
                </span>
              </div>
              <Link href="/admin/support/tickets" className="text-xs font-bold text-emerald-700 hover:underline shrink-0">
                View My Tickets
              </Link>
            </div>
          )}

          <form onSubmit={handleCreateTicket} noValidate className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Your Name" required error={ticketErrors.name}>
              <Input value={ticketForm.name} onChange={(e) => setTicketForm((p) => ({ ...p, name: e.target.value }))} error={ticketErrors.name} />
            </FormField>
            <FormField label="Phone" required error={ticketErrors.phone}>
              <Input value={ticketForm.phone} onChange={(e) => setTicketForm((p) => ({ ...p, phone: e.target.value }))} error={ticketErrors.phone} />
            </FormField>
            <FormField label="Email" required error={ticketErrors.email}>
              <Input type="email" value={ticketForm.email} onChange={(e) => setTicketForm((p) => ({ ...p, email: e.target.value }))} error={ticketErrors.email} />
            </FormField>
            <FormField label="Request Type">
              <Select
                value={ticketForm.requestType}
                onChange={(e) => setTicketForm((p) => ({ ...p, requestType: e.target.value }))}
                options={["Technical Support", "Feature Request", "Configuration", "Account & Billing", "Data Import"]}
              />
            </FormField>
            <FormField label="Subject" required error={ticketErrors.subject} className="sm:col-span-2">
              <Input placeholder="Brief summary of the issue or request" value={ticketForm.subject} onChange={(e) => setTicketForm((p) => ({ ...p, subject: e.target.value }))} error={ticketErrors.subject} />
            </FormField>
            <FormField label="Priority">
              <Select value={ticketForm.priority} onChange={(e) => setTicketForm((p) => ({ ...p, priority: e.target.value }))} options={["Low", "Medium", "High"]} />
            </FormField>
            <div />
            <FormField label="Description" required error={ticketErrors.description} className="sm:col-span-2">
              <Textarea rows={4} placeholder="Share detailed steps, screenshots description, or project ID..." value={ticketForm.description} onChange={(e) => setTicketForm((p) => ({ ...p, description: e.target.value }))} error={ticketErrors.description} />
            </FormField>

            {/* Attachments Upload UI */}
            <div className="sm:col-span-2 space-y-2">
              <label className="block text-xs font-semibold text-slate-700">Attachments</label>
              <div
                onClick={() => fileRef.current?.click()}
                className="border-2 border-dashed border-slate-200 hover:border-blue-400 rounded-xl p-5 text-center cursor-pointer bg-slate-50/50 hover:bg-blue-50/30 transition-colors"
              >
                <Upload className="h-5 w-5 text-slate-400 mx-auto mb-1.5" />
                <p className="text-xs font-medium text-slate-700">
                  Click to select files (preview only, no upload to server)
                </p>
                <p className="text-[11px] text-slate-400 mt-0.5">PNG, JPG, PDF, CSV up to 10 MB</p>
                <input
                  ref={fileRef}
                  type="file"
                  multiple
                  className="hidden"
                  onChange={handleFilePick}
                />
              </div>

              {attachments.length > 0 && (
                <div className="space-y-1.5 pt-1">
                  {attachments.map((file, idx) => (
                    <div
                      key={`${file.name}-${idx}`}
                      className="flex items-center justify-between px-3 py-2 rounded-lg bg-slate-50 border border-slate-200 text-xs"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <Paperclip className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        <span className="truncate font-medium text-slate-800">{file.name}</span>
                        <span className="text-slate-400 shrink-0">({file.size})</span>
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setAttachments((prev) => prev.filter((_, i) => i !== idx))
                        }
                        className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                        aria-label="Remove attachment"
                      >
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit" size="lg">
                Submit Ticket
              </Button>
            </div>
          </form>
        </Card>
      )}

      {/* MY TICKETS */}
      {section === "tickets" && (
        <DataTable
          columns={ticketColumns}
          data={tickets}
          searchPlaceholder="Search ticket ID, subject, type..."
          onRowClick={(r) => setSelectedTicket(r)}
        />
      )}

      {/* SOLVED */}
      {section === "solved" && (
        <DataTable
          columns={ticketColumns}
          data={solvedTickets}
          searchPlaceholder="Search solved tickets..."
          emptyTitle="No solved tickets yet"
          onRowClick={(r) => setSelectedTicket(r)}
        />
      )}

      {/* BOOK A CALL */}
      {section === "book-call" && (
        <Card className="p-5 sm:p-6 max-w-2xl">
          <h2 className="text-base font-bold text-slate-900">Book a Support Call</h2>
          <p className="text-xs text-slate-500 mt-0.5 mb-5">
            Schedule a 30-minute walkthrough with the CRM Software team (demo scheduler).
          </p>
          {callBooked ? (
            <div className="p-6 rounded-xl bg-emerald-50 border border-emerald-200 text-center space-y-2">
              <CalendarDays className="h-8 w-8 text-emerald-600 mx-auto" />
              <p className="text-sm font-bold text-emerald-900">Call Request Confirmed!</p>
              <p className="text-xs text-emerald-800">
                {formatDate(callForm.date)} at {callForm.slot} — {callForm.topic}
              </p>
              <Button variant="secondary" size="sm" onClick={() => setCallBooked(false)} className="mt-2">
                Schedule Another
              </Button>
            </div>
          ) : (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setCallBooked(true);
                toast.success("Support call scheduled (demo preview).");
              }}
              className="space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <FormField label="Preferred Date">
                  <Input type="date" value={callForm.date} onChange={(e) => setCallForm((p) => ({ ...p, date: e.target.value }))} />
                </FormField>
                <FormField label="Time Slot">
                  <Select value={callForm.slot} onChange={(e) => setCallForm((p) => ({ ...p, slot: e.target.value }))} options={["10:00 AM", "11:00 AM", "02:30 PM", "04:00 PM", "05:30 PM"]} />
                </FormField>
              </div>
              <FormField label="Topic">
                <Select value={callForm.topic} onChange={(e) => setCallForm((p) => ({ ...p, topic: e.target.value }))} options={["CRM Workflow Walkthrough", "Channel Partner Setup", "Reports & Analytics", "Lead Import Assistance"]} />
              </FormField>
              <FormField label="Additional Notes">
                <Textarea rows={3} value={callForm.notes} onChange={(e) => setCallForm((p) => ({ ...p, notes: e.target.value }))} />
              </FormField>
              <Button type="submit">Confirm Call Slot</Button>
            </form>
          )}
        </Card>
      )}

      {/* ACADEMY */}
      {section === "academy" && (
        <div className="space-y-4">
          <SearchInput value={academyQuery} onChange={setAcademyQuery} placeholder="Search CRM Academy tutorials..." className="max-w-md" />
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredArticles.map((art) => (
              <Card key={art.id} className="p-5 flex flex-col justify-between gap-4 hover:border-blue-300 transition-colors">
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <StatusBadge label={art.category} tone="blue" />
                    <span className="text-[11px] text-slate-400">{art.duration}</span>
                  </div>
                  <h3 className="text-sm font-bold text-slate-900">{art.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed">{art.summary}</p>
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                  <span className="text-[11px] font-medium text-slate-500">{art.level}</span>
                  <Button variant="soft" size="xs" onClick={() => setSelectedArticle(art)}>
                    Read Guide
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* PROFILE */}
      {section === "profile" && (
        <Card className="p-5 sm:p-6 max-w-2xl">
          <h2 className="text-base font-bold text-slate-900 mb-4">Your Profile</h2>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateDemoUser(profileForm);
              toast.success("Profile updated locally.");
            }}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <FormField label="Full Name">
              <Input value={profileForm.name} onChange={(e) => setProfileForm((p) => ({ ...p, name: e.target.value }))} />
            </FormField>
            <FormField label="Email">
              <Input type="email" value={profileForm.email} onChange={(e) => setProfileForm((p) => ({ ...p, email: e.target.value }))} />
            </FormField>
            <FormField label="Designation">
              <Input value={profileForm.designation} onChange={(e) => setProfileForm((p) => ({ ...p, designation: e.target.value }))} />
            </FormField>
            <FormField label="Phone">
              <Input value={profileForm.phone} onChange={(e) => setProfileForm((p) => ({ ...p, phone: e.target.value }))} />
            </FormField>
            <FormField label="Company" className="sm:col-span-2">
              <Input value={profileForm.company} onChange={(e) => setProfileForm((p) => ({ ...p, company: e.target.value }))} />
            </FormField>
            <div className="sm:col-span-2 flex justify-end pt-2">
              <Button type="submit">Save Profile</Button>
            </div>
          </form>
        </Card>
      )}

      {/* Ticket Detail Drawer */}
      <Drawer
        isOpen={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={`Ticket ${selectedTicket?.id || ""}`}
        subtitle={selectedTicket?.subject}
        footer={
          selectedTicket && selectedTicket.status !== "Solved" ? (
            <Button
              variant="success"
              size="sm"
              onClick={() => {
                upsertItem("tickets", { ...selectedTicket, status: "Solved" }, "TKT");
                setSelectedTicket(null);
                toast.success("Ticket marked as Solved.");
              }}
            >
              Mark Solved
            </Button>
          ) : null
        }
      >
        {selectedTicket && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedTicket.status} dot />
              <StatusBadge label={selectedTicket.priority} />
            </div>
            <div className="rounded-xl bg-slate-50 border border-slate-200 p-4 space-y-2">
              <p><strong>Submitted by:</strong> {selectedTicket.name}</p>
              <p><strong>Email:</strong> {selectedTicket.email}</p>
              <p><strong>Phone:</strong> {selectedTicket.phone}</p>
              <p><strong>Type:</strong> {selectedTicket.requestType}</p>
              <p><strong>Created:</strong> {formatDate(selectedTicket.createdDate)}</p>
            </div>
            <div>
              <p className="font-semibold text-slate-800 mb-1">Description</p>
              <p className="text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
                {selectedTicket.description}
              </p>
            </div>
            {selectedTicket.attachments?.length > 0 && (
              <div>
                <p className="font-semibold text-slate-800 mb-1.5">Attachments</p>
                {selectedTicket.attachments.map((f, i) => (
                  <div key={i} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-slate-50 border border-slate-200">
                    <Paperclip className="h-3.5 w-3.5 text-slate-400" />
                    <span>{f.name}</span>
                    <span className="text-slate-400">({f.size})</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Academy Reader Drawer */}
      <Drawer
        isOpen={Boolean(selectedArticle)}
        onClose={() => setSelectedArticle(null)}
        title={selectedArticle?.title || ""}
        subtitle={`${selectedArticle?.category || ""} · ${selectedArticle?.duration || ""}`}
      >
        {selectedArticle && (
          <div className="space-y-4 text-xs text-slate-700 leading-relaxed">
            <StatusBadge label={selectedArticle.level} tone="indigo" />
            <p>{selectedArticle.summary}</p>
            <div className="rounded-xl bg-blue-50/70 border border-blue-100 p-4 space-y-2">
              <p className="font-bold text-slate-900">Key Steps</p>
              <ol className="list-decimal list-inside space-y-1.5 text-slate-700">
                <li>Navigate to the relevant module from the left CRM Software sidebar.</li>
                <li>Use filters and saved views to isolate high-priority records.</li>
                <li>Update statuses and log notes to maintain a complete activity timeline.</li>
                <li>Export clean CSV reports anytime for team reviews.</li>
              </ol>
            </div>
          </div>
        )}
      </Drawer>
    </div>
  );
}
