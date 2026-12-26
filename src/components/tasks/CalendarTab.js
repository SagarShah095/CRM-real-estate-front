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
  ChevronLeft,
  ChevronRight,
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

function toISO(d) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export default function CalendarTab() {
  const { toast } = useToast();
  const { tasks, siteVisits, customEvents, projects, agents, upsertItem, deleteItem } =
    useDemoData();

  const [view, setView] = useState("month"); // month | week | day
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

  // Merge tasks, siteVisits, and customEvents into unified calendar items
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
      colorClass: "bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100",
      dotClass: "bg-violet-600",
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

  const openAddEvent = (dateISO = toISO(cursor)) => {
    setEditingCustom(null);
    setForm({
      title: "",
      type: "Meeting",
      date: dateISO,
      time: "11:00",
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

  const handleSaveEvent = (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Event title is required.");
      return;
    }

    if (editingCustom?.id && editingCustom.source === "tasks") {
      const orig = tasks.find((t) => t.id === editingCustom?.id);
      upsertItem("tasks", {
        ...orig,
        title: form.title,
        scheduleDate: form.date,
        scheduleTime: form.time,
        project: form.project,
        assignedTo: form.assignedTo,
        agenda: form.notes,
      }, "TSK");
    } else if (editingCustom?.id && editingCustom.source === "siteVisits") {
      const orig = siteVisits.find((v) => v.id === editingCustom?.id);
      upsertItem("siteVisits", {
        ...orig,
        title: form.title,
        scheduleDate: form.date,
        scheduleTime: form.time,
        project: form.project,
        assignedTo: form.assignedTo,
        remark: form.notes,
      }, "SV");
    } else {
      upsertItem(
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
      : formatDate(toISO(cursor));

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <div className="inline-flex rounded-xl border border-slate-200 overflow-hidden bg-white">
            <button
              type="button"
              onClick={() => moveCursor(-1)}
              className="p-2 hover:bg-slate-50 text-slate-600 cursor-pointer"
              aria-label="Previous"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={() => setCursor(new Date(`${TODAY_ISO}T00:00:00`))}
              className="px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 border-x border-slate-200 cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => moveCursor(1)}
              className="p-2 hover:bg-slate-50 text-slate-600 cursor-pointer"
              aria-label="Next"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <h2 className="text-sm sm:text-base font-bold text-slate-900 ml-2">
            {headerTitle}
          </h2>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="inline-flex items-center gap-3 text-[11px] font-medium text-slate-600 mr-1">
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-blue-600" />
              Task
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-violet-600" />
              Site Visit
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-emerald-600" />
              Event
            </span>
          </div>

          <div className="inline-flex rounded-xl bg-slate-100 p-0.5 border border-slate-200">
            {["month", "week", "day"].map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setView(v)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                  view === v
                    ? "bg-white text-blue-700 shadow-xs"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {v}
              </button>
            ))}
          </div>

          <Button variant="primary" size="sm" onClick={() => openAddEvent()}>
            <Plus className="h-3.5 w-3.5" />
            <span>Add Event</span>
          </Button>
        </div>
      </div>

      {/* MONTH VIEW */}
      {view === "month" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle overflow-hidden">
          <div className="table-scroll">
            <div className="min-w-[680px]">
              <div className="grid grid-cols-7 bg-slate-50 border-b border-slate-100">
                {DAYS.map((d) => (
                  <div
                    key={d}
                    className="py-2.5 px-3 text-[11px] font-semibold uppercase tracking-wider text-slate-500 text-center"
                  >
                    {d}
                  </div>
                ))}
              </div>
              <div className="grid grid-cols-7 divide-x divide-y divide-slate-100">
                {monthCells.map((cell) => {
                  const items = eventsByDate[cell.iso] || [];
                  const isToday = cell.iso === TODAY_ISO;
                  return (
                    <div
                      key={cell.iso}
                      className={`min-h-[108px] p-2 flex flex-col gap-1 ${
                        cell.inMonth ? "bg-white" : "bg-slate-50/50"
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
                            className={`w-full text-left px-1.5 py-1 rounded-md border text-[10px] font-semibold truncate flex items-center gap-1 cursor-pointer transition-colors ${ev.colorClass}`}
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
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-7 divide-y md:divide-y-0 md:divide-x divide-slate-100">
            {weekDays.map((day) => {
              const items = eventsByDate[day.iso] || [];
              const isToday = day.iso === TODAY_ISO;
              return (
                <div key={day.iso} className="min-h-[240px] p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100">
                    <div>
                      <p className="text-[10px] font-semibold uppercase text-slate-400">
                        {DAYS[day.date.getDay()]}
                      </p>
                      <p
                        className={`text-sm font-bold ${
                          isToday ? "text-blue-600" : "text-slate-900"
                        }`}
                      >
                        {day.date.getDate()} {MONTHS[day.date.getMonth()].slice(0, 3)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => openAddEvent(day.iso)}
                      className="p-1 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-blue-600 cursor-pointer"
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
                        className={`w-full text-left p-2 rounded-xl border text-[11px] cursor-pointer transition-colors ${ev.colorClass}`}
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

      {/* DAY VIEW */}
      {view === "day" && (
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle p-5 space-y-3">
          {(eventsByDate[toISO(cursor)] || []).length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <p className="text-sm font-semibold text-slate-700">
                No scheduled events on {formatDate(toISO(cursor))}
              </p>
              <Button variant="soft" size="sm" onClick={() => openAddEvent(toISO(cursor))}>
                <Plus className="h-3.5 w-3.5" />
                Add Event for This Day
              </Button>
            </div>
          ) : (
            (eventsByDate[toISO(cursor)] || [])
              .sort((a, b) => (a.time || "").localeCompare(b.time || ""))
              .map((ev) => (
                <button
                  key={`${ev.source}-${ev.id}`}
                  type="button"
                  onClick={() => setSelectedEvent(ev)}
                  className="w-full text-left p-4 rounded-xl border border-slate-200 hover:border-blue-300 bg-slate-50/40 hover:bg-white transition-all flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className={`h-3 w-3 rounded-full shrink-0 ${ev.dotClass}`} />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {ev.title}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5">
                        {ev.time} · {ev.project} · {ev.assignedTo}
                      </p>
                    </div>
                  </div>
                  <StatusBadge label={ev.kind} />
                </button>
              ))
          )}
        </div>
      )}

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
