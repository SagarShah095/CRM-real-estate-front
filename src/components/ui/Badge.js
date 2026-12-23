"use client";

const TONE_CLASSES = {
  blue: "bg-blue-50 text-blue-700 border-blue-200/80",
  sky: "bg-sky-50 text-sky-700 border-sky-200/80",
  emerald: "bg-emerald-50 text-emerald-700 border-emerald-200/80",
  amber: "bg-amber-50 text-amber-700 border-amber-200/80",
  rose: "bg-rose-50 text-rose-700 border-rose-200/80",
  violet: "bg-violet-50 text-violet-700 border-violet-200/80",
  indigo: "bg-indigo-50 text-indigo-700 border-indigo-200/80",
  slate: "bg-slate-100 text-slate-700 border-slate-200/80",
};

const STATUS_TONE_MAP = {
  fresh: "blue",
  new: "blue",
  contacted: "sky",
  qualified: "indigo",
  "site visit scheduled": "violet",
  "site visit": "violet",
  "site visit done": "emerald",
  negotiation: "amber",
  "proposal sent": "amber",
  qualification: "indigo",
  booked: "emerald",
  "closed won": "emerald",
  registered: "emerald",
  confirmed: "emerald",
  completed: "emerald",
  cleared: "emerald",
  solved: "emerald",
  active: "emerald",
  available: "emerald",
  yes: "emerald",
  pending: "amber",
  "pending clearance": "amber",
  "agreement pending": "amber",
  "token verification": "amber",
  "under review": "amber",
  "launching soon": "sky",
  hold: "amber",
  upcoming: "blue",
  scheduled: "violet",
  "in progress": "blue",
  open: "blue",
  overdue: "rose",
  failed: "rose",
  lost: "rose",
  inactive: "slate",
  paused: "amber",
  no: "slate",
  high: "rose",
  medium: "amber",
  low: "slate",
  platinum: "indigo",
  gold: "amber",
  silver: "slate",
  bronze: "amber",
};

export default function StatusBadge({
  label,
  tone,
  dot = false,
  className = "",
}) {
  const key = String(label || "").toLowerCase().trim();
  const resolvedTone = tone || STATUS_TONE_MAP[key] || "slate";
  const classes = TONE_CLASSES[resolvedTone] || TONE_CLASSES.slate;

  const dotColors = {
    blue: "bg-blue-500",
    sky: "bg-sky-500",
    emerald: "bg-emerald-500",
    amber: "bg-amber-500",
    rose: "bg-rose-500",
    violet: "bg-violet-500",
    indigo: "bg-indigo-500",
    slate: "bg-slate-400",
  };

  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border whitespace-nowrap ${classes} ${className}`}
    >
      {dot && (
        <span
          className={`h-1.5 w-1.5 rounded-full ${dotColors[resolvedTone] || dotColors.slate}`}
        />
      )}
      {label || "—"}
    </span>
  );
}
