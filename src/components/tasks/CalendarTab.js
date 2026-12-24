"use client";

import { useState, useMemo } from "react";
import { useDemoData } from "@/context/DemoDataContext";
import { useToast } from "@/context/ToastContext";
import { TODAY_ISO } from "@/data/mockData";
import { formatDate } from "@/utils/formatters";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/Badge";
import Drawer from "@/components/ui/Drawer";
import Modal from "@/components/ui/Modal";
import { FormField, Input, Select, Textarea } from "@/components/ui/FormFields";
import ConfirmationModal from "@/components/common/ConfirmationModal";
import {
  Plus,
  Calendar as CalIcon,
  Clock,
  Building2,
  User,
  Pencil,
  Trash2,
} from "lucide-react";

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const DAY_HOURS = Array.from({ length: 15 }, (_, i) => i + 7); // 7 AM – 9 PM

function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatHourLabel(h) {
  if (h === 12) return "12 PM";
  return h > 12 ? `${h - 12} PM` : `${h} AM`;
}

function parseEventHour(timeStr) {
  if (!timeStr) return 9;
  const m = String(timeStr).match(/(\d{1,2})/);
  if (!m) return 9;
  let hr = Number(m[1]);
  if (/pm/i.test(timeStr) && hr < 12) hr += 12;
  if (/am/i.test(timeStr) && hr === 12) hr = 0;
  return hr;
}

export default function CalendarTab() {
  const { toast } = useToast();
  const { tasks, siteVisits, customEvents, projects, agents, upsertItem, deleteItem } =
    useDemoData();

  const [view, setView] = useState("day"); // month | week | day
  const [cursor, setCursor] = useState(() => new Date(`${TODAY_ISO}T00:00:00`));
  const [selectedEvent, setSelectedEvent] = useState(null);
  const [eventModalOpen, setEventModalOpen] = useState(false);
  const [editingCustom, setEditingCustom] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [form, setForm] = useState({
    title: "",
    type: "Meeting",
    date: TODAY_ISO,
    time: "11:00",
    project: "All Projects",
    assignedTo: "",
    notes: "",
  });

  const allEvents = useMemo(() => {
    const tEvents = tasks.map((t) => ({
      id: t.id,
      source: "tasks",
      kind: "Task",
      title: t.title,
      date: t.scheduleDate,
      time: t.scheduleTime || "09:00",
      project: t.project,
      assignedTo: t.assignedTo,
      notes: t.agenda || t.remarks,
      status: t.status,
      leadName: t.leadName,
      colorClass: "bg-blue-50 text-blue-700 border-blue-200 hover:bg-blue-100",
      dotClass: "bg-blue-600",
    }));
    const vEvents = siteVisits.map((v) => ({
      id: v.id,
      source: "siteVisits",
      kind: "Site Visit",
      title: v.title,
      date: v.scheduleDate,
      time: v.scheduleTime || "11:00",
      project: v.project,
      assignedTo: v.assignedTo,
      notes: v.remark,
      status: v.siteVisitStatus,
      leadName: v.leadName,
      colorClass: "bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100",
      dotClass: "bg-indigo-600",
    }));
    const cEvents = customEvents.map((e) => ({
      id: e.id,
      source: "customEvents",
      kind: e.type || "Event",
      title: e.title,
      date: e.date,
      time: e.time || "10:00",
      project: e.project,
      assignedTo: e.assignedTo,
      notes: e.notes,
      status: "Scheduled",
      colorClass: "bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100",
      dotClass: "bg-emerald-600",
    }));
    return [...tEvents, ...vEvents, ...cEvents];
  }, [tasks, siteVisits, customEvents]);

  const eventsByDate = useMemo(() => {
    const map = {};
    allEvents.forEach((ev) => {
      if (!map[ev.date]) map[ev.date] = [];
      map[ev.date].push(ev);
    });
    return map;
  }, [allEvents]);

  const moveCursor = (delta) => {
    const next = new Date(cursor);
    if (view === "month") next.setMonth(next.getMonth() + delta);
    else if (view === "week") next.setDate(next.getDate() + delta * 7);
    else next.setDate(next.getDate() + delta);
    setCursor(next);
  };

  const monthCells = useMemo(() => {
    const year = cursor.getFullYear();
    const month = cursor.getMonth();
    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells = [];
    for (let i = 0; i < firstDay; i++) {
      const d = new Date(year, month, i - firstDay + 1);
      cells.push({ date: d, iso: toISO(d), inMonth: false });
    }
    for (let d = 1; d <= daysInMonth; d++) {
      const dt = new Date(year, month, d);
      cells.push({ date: dt, iso: toISO(dt), inMonth: true });
    }
    while (cells.length % 7 !== 0) {
      const dt = new Date(year, month, daysInMonth + (cells.length - firstDay - daysInMonth + 1));
      cells.push({ date: dt, iso: toISO(dt), inMonth: false });
    }
    return cells;
  }, [cursor]);

  const weekDays = useMemo(() => {
    const start = new Date(cursor);
    start.setDate(start.getDate() - start.getDay());
    return Array.from({ length: 7 }).map((_, i) => {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      return { date: d, iso: toISO(d) };
    });
  }, [cursor]);

  const openAddEvent = (dateISO = toISO(cursor), time = "11:00") => {
    setEditingCustom(null);
    setForm({
      title: "",
      type: "Meeting",
      date: dateISO,
      time,
      project: projects[0]?.name || "All Projects",
      assignedTo: agents[0]?.name || "",
      notes: "",
    });
    setEventModalOpen(true);
  };

  const openEditEvent = (ev) => {
    setSelectedEvent(null);
    setEditingCustom(ev);
    setForm({
      title: ev.title,
      type: ev.kind,
      date: ev.date,
      time: ev.time || "11:00",
      project: ev.project || "All Projects",
      assignedTo: ev.assignedTo || "",
      notes: ev.notes || "",
    });
    setEventModalOpen(true);
  };

  const handleSaveEvent = async (e) => {
    e?.preventDefault();
    if (!form.title.trim()) {
      toast.error("Event title is required.");
      return;
    }

    if (editingCustom?.id && editingCustom.source === "tasks") {
      const orig = tasks.find((t) => t.id === editingCustom?.id);
      await upsertItem(
        "tasks",
        {
          ...orig,
          title: form.title,
          scheduleDate: form.date,
          scheduleTime: form.time,
          project: form.project,
          assignedTo: form.assignedTo,
          agenda: form.notes,
        },
        "TSK"
      );
    } else if (editingCustom?.id && editingCustom.source === "siteVisits") {
      const orig = siteVisits.find((v) => v.id === editingCustom?.id);
      await upsertItem(
        "siteVisits",
        {
          ...orig,
          title: form.title,
          scheduleDate: form.date,
          scheduleTime: form.time,
          project: form.project,
          assignedTo: form.assignedTo,
          remark: form.notes,
        },
        "SV"
      );
    } else {
      await upsertItem(
        "customEvents",
        {
          ...(editingCustom?.id ? { id: editingCustom.id } : {}),
          ...form,
        },
        "EVT"
      );
    }

    toast.success(editingCustom ? "Event updated." : "Event added to calendar.");
    setEventModalOpen(false);
  };

  const headerTitle =
    view === "month"
      ? `${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`
      : view === "week"
      ? `${formatDate(weekDays[0].iso)} – ${formatDate(weekDays[6].iso)}`
      : `${cursor.getDate()} ${MONTHS[cursor.getMonth()]} ${cursor.getFullYear()}`;

  const dayEvents = eventsByDate[toISO(cursor)] || [];

  return (
    <div className="space-y-4">
      {/* Single White Card matching Exact Screenshot #5 */}
      <section className="bg-white rounded-xl border border-slate-200/90 shadow-xs overflow-hidden">
        {/* Card Header: Calendar left + Add button right */}
        <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <h2 className="text-[13px] font-bold text-slate-900">Calendar</h2>
            <div className="hidden sm:flex items-center gap-3 text-[11px] font-medium text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-blue-600" />
                Task
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-indigo-600" />
                Site Visit
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-emerald-600" />
                Event
              </span>
            </div>
          </div>
          <Button variant="primary" size="sm" onClick={() => openAddEvent()}>
            Add
          </Button>
        </div>

        {/* Sub-Toolbar: [Month | Week | Day] left · Date centered · [Previous | Today | Next] right */}
        <div className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="inline-flex rounded-md border border-slate-200 overflow-hidden bg-white self-start">
            {["month", "week", "day"].map((v, i) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-1.5 text-xs font-medium capitalize cursor-pointer transition-colors ${
                  i > 0 ? "border-l border-slate-200" : ""
                } ${
                  view === v
                    ? "bg-blue-50 text-blue-700 font-semibold"
                    : "text-slate-600 hover:bg-slate-50"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <p className="text-xs sm:text-[13px] font-bold text-slate-900 sm:text-center">
            {headerTitle}
          </p>

          <div className="inline-flex rounded-md border border-slate-200 overflow-hidden bg-white self-start sm:self-auto">
            <button
              type="button"
              onClick={() => moveCursor(-1)}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 cursor-pointer transition-colors"
            >
              Previous
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(`${TODAY_ISO}T00:00:00`))}
              className="px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-50 border-x border-slate-200 cursor-pointer transition-colors"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => moveCursor(1)}
              className="px-3 py-1.5 text-xs font-medium text-blue-700 hover:bg-blue-50 cursor-pointer transition-colors"
            >
              Next
            </button>
          </div>
        </div>

        {/* Grid Body */}
        <div className="px-4 pb-4">
          {/* MONTH VIEW */}
          {view === "month" && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="table-scroll">
                <div className="min-w-[680px]">
                  <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-200">
                    {DAYS.map((d) => (
                      <div
                        key={d}
                        className="py-2 px-3 text-[10.5px] font-bold uppercase tracking-wider text-slate-500 text-center"
                      >
                        {d}
                      </div>
                    ))}
                  </div>
                  <div className="grid grid-cols-7 divide-x divide-y divide-slate-200">
                    {monthCells.map((cell) => {
                      const items = eventsByDate[cell.iso] || [];
                      const isToday = cell.iso === TODAY_ISO;
                      return (
                        <div
                          key={cell.iso}
                          className={`min-h-[104px] p-2 flex flex-col gap-1 ${
                            cell.inMonth ? "bg-white" : "bg-slate-50/60"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span
                              className={`text-xs font-semibold h-6 w-6 rounded-full flex items-center justify-center ${
                                isToday
                                  ? "bg-blue-600 text-white"
                                  : cell.inMonth
                                  ? "text-slate-800"
                                  : "text-slate-400"
                              }`}
                            >
                              {cell.date.getDate()}
                            </span>
                            {cell.inMonth && (
                              <button
                                type="button"
                                onClick={() => openAddEvent(cell.iso)}
                                className="opacity-0 hover:opacity-100 text-slate-400 hover:text-blue-600 p-0.5 rounded cursor-pointer transition-opacity"
                                title="Add event"
                              >
                                <Plus className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          <div className="space-y-1">
                            {items.slice(0, 3).map((ev) => (
                              <button
                                key={`${ev.source}-${ev.id}`}
                                type="button"
                                onClick={() => setSelectedEvent(ev)}
                                className={`w-full text-left px-1.5 py-0.5 rounded border text-[10px] font-semibold truncate flex items-center gap-1 cursor-pointer transition-colors ${ev.colorClass}`}
                              >
                                <span className={`h-1.5 w-1.5 rounded-full shrink-0 ${ev.dotClass}`} />
                                <span className="truncate">{ev.title}</span>
                              </button>
                            ))}
                            {items.length > 3 && (
                              <span className="text-[10px] font-medium text-slate-500 pl-1">
                                +{items.length - 3} more
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* WEEK VIEW */}
          {view === "week" && (
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                {weekDays.map((day) => {
                  const items = eventsByDate[day.iso] || [];
                  const isToday = day.iso === TODAY_ISO;
                  return (
                    <div key={day.iso} className="min-h-[260px] p-2.5 flex flex-col gap-2">
                      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                        <div>
                          <p className="text-[10px] font-semibold uppercase text-slate-400">
                            {DAYS[day.date.getDay()]}
                          </p>
                          <p
                            className={`text-xs font-bold ${
                              isToday ? "text-blue-600" : "text-slate-900"
                            }`}
                          >
                            {day.date.getDate()} {MONTHS[day.date.getMonth()].slice(0, 3)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => openAddEvent(day.iso)}
                          className="p-1 rounded hover:bg-slate-100 text-slate-400 hover:text-blue-600 cursor-pointer"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      {items.length === 0 ? (
                        <p className="text-[11px] text-slate-400 italic mt-2">No events</p>
                      ) : (
                        items.map((ev) => (
                          <button
                            key={`${ev.source}-${ev.id}`}
                            type="button"
                            onClick={() => setSelectedEvent(ev)}
                            className={`w-full text-left p-2 rounded-lg border text-[11px] cursor-pointer transition-colors ${ev.colorClass}`}
                          >
                            <p className="font-semibold truncate">{ev.title}</p>
                            <p className="opacity-80 text-[10px] mt-0.5">{ev.time}</p>
                          </button>
                        ))
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* DAY VIEW: Crisp Hour Slot Grid matching Exact Screenshot #5 */}
          {view === "day" && (
            <div className="border border-slate-200 rounded-lg divide-y divide-slate-200 overflow-hidden">
              {DAY_HOURS.map((hr) => {
                const slotEvents = dayEvents.filter((ev) => {
                  const eh = parseEventHour(ev.time);
                  if (hr === 7 && eh < 7) return true;
                  if (hr === 21 && eh > 21) return true;
                  return eh === hr;
                });
                const timeDefault = `${String(hr).padStart(2, "0")}:00`;
                return (
                  <div
                    key={hr}
                    className="group min-h-[82px] px-3.5 py-2.5 flex flex-col gap-2 hover:bg-slate-50/50 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-bold text-slate-800">
                        {formatHourLabel(hr)}
                      </span>
                      <button
                        type="button"
                        onClick={() => openAddEvent(toISO(cursor), timeDefault)}
                        className="opacity-0 group-hover:opacity-100 text-[11px] font-medium text-blue-600 hover:underline cursor-pointer transition-opacity"
                      >
                        + Add
                      </button>
                    </div>
                    {slotEvents.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {slotEvents.map((ev) => (
                          <button
                            key={`${ev.source}-${ev.id}`}
                            type="button"
                            onClick={() => setSelectedEvent(ev)}
                            className={`text-left px-2.5 py-1.5 rounded-lg border text-xs font-medium flex items-center gap-2 cursor-pointer transition-colors ${ev.colorClass}`}
                          >
                            <span className={`h-2 w-2 rounded-full shrink-0 ${ev.dotClass}`} />
                            <span className="font-semibold">{ev.title}</span>
                            <span className="text-[10px] opacity-80">{ev.time}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Event Detail Drawer */}
      <Drawer
        isOpen={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title || "Event Details"}
        subtitle={`${selectedEvent?.kind || ""} · ${formatDate(selectedEvent?.date)}`}
        footer={
          selectedEvent && (
            <>
              <Button
                variant="dangerSoft"
                size="sm"
                onClick={() => {
                  setDeleteTarget(selectedEvent);
                  setSelectedEvent(null);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={() => openEditEvent(selectedEvent)}
              >
                <Pencil className="h-3.5 w-3.5" />
                Edit Event
              </Button>
            </>
          )
        }
      >
        {selectedEvent && (
          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-2">
              <StatusBadge label={selectedEvent.kind} />
              {selectedEvent.status && <StatusBadge label={selectedEvent.status} dot />}
            </div>
            <div className="space-y-3 rounded-xl bg-slate-50 border border-slate-200/70 p-4">
              <div className="flex items-center gap-2.5 text-slate-700">
                <CalIcon className="h-4 w-4 text-slate-400" />
                <span>{formatDate(selectedEvent.date)}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Clock className="h-4 w-4 text-slate-400" />
                <span>{selectedEvent.time || "—"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <Building2 className="h-4 w-4 text-slate-400" />
                <span>{selectedEvent.project || "All Projects"}</span>
              </div>
              <div className="flex items-center gap-2.5 text-slate-700">
                <User className="h-4 w-4 text-slate-400" />
                <span>Assigned to: {selectedEvent.assignedTo || "—"}</span>
              </div>
            </div>
            {selectedEvent.notes && (
              <div>
                <p className="font-semibold text-slate-700 mb-1">Notes</p>
                <p className="text-slate-600 leading-relaxed bg-white border border-slate-200 rounded-xl p-3">
                  {selectedEvent.notes}
                </p>
              </div>
            )}
          </div>
        )}
      </Drawer>

      {/* Add / Edit Event Modal */}
      <Modal
        isOpen={eventModalOpen}
        onClose={() => setEventModalOpen(false)}
        title={editingCustom ? "Edit Calendar Event" : "Add Calendar Event"}
        size="md"
        footer={
          <>
            <Button variant="secondary" onClick={() => setEventModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" onClick={handleSaveEvent}>
              {editingCustom ? "Save Changes" : "Add Event"}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSaveEvent} className="space-y-4">
          <FormField label="Event Title" required>
            <Input
              placeholder="e.g. Investor briefing call"
              value={form.title}
              onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
            />
          </FormField>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Type">
              <Select
                value={form.type}
                onChange={(e) => setForm((p) => ({ ...p, type: e.target.value }))}
                options={["Meeting", "Event", "Task", "Site Visit"]}
                disabled={Boolean(editingCustom)}
              />
            </FormField>
            <FormField label="Project">
              <Select
                value={form.project}
                onChange={(e) => setForm((p) => ({ ...p, project: e.target.value }))}
                options={["All Projects", ...projects.map((p) => p.name)]}
              />
            </FormField>
            <FormField label="Date" required>
              <Input
                type="date"
                value={form.date}
                onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))}
              />
            </FormField>
            <FormField label="Time">
              <Input
                type="time"
                value={form.time}
                onChange={(e) => setForm((p) => ({ ...p, time: e.target.value }))}
              />
            </FormField>
          </div>
          <FormField label="Assigned To">
            <Select
              value={form.assignedTo}
              onChange={(e) => setForm((p) => ({ ...p, assignedTo: e.target.value }))}
              options={agents.map((a) => a.name)}
            />
          </FormField>
          <FormField label="Notes">
            <Textarea
              rows={3}
              value={form.notes}
              onChange={(e) => setForm((p) => ({ ...p, notes: e.target.value }))}
            />
          </FormField>
        </form>
      </Modal>

      <ConfirmationModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (!deleteTarget?.id || !deleteTarget?.source) return;
          deleteItem(deleteTarget.source, deleteTarget.id);
          toast.success("Calendar event deleted.");
          setDeleteTarget(null);
        }}
        title="Delete Event"
        message={`Delete "${deleteTarget?.title || "this event"}" from the calendar?`}
        confirmText="Delete"
        variant="danger"
      />
    </div>
  );
}
