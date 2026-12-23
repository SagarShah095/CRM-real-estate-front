"use client";

import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function Card({ children, className = "", ...props }) {
  return (
    <div
      className={`bg-white rounded-2xl border border-slate-200/80 shadow-card-subtle ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}

export function PageHeader({
  title,
  subtitle,
  badge,
  actions,
  className = "",
}) {
  return (
    <div
      className={`flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 ${className}`}
    >
      <div className="min-w-0">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight">
            {title}
          </h1>
          {badge && (
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-700 border border-blue-200/80">
              {badge}
            </span>
          )}
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-slate-500 mt-1">{subtitle}</p>
        )}
      </div>
      {actions && (
        <div className="flex items-center gap-2 flex-wrap shrink-0">
          {actions}
        </div>
      )}
    </div>
  );
}

const ACCENTS = {
  blue: "bg-blue-50 text-blue-600 border-blue-100",
  emerald: "bg-emerald-50 text-emerald-600 border-emerald-100",
  amber: "bg-amber-50 text-amber-600 border-amber-100",
  rose: "bg-rose-50 text-rose-600 border-rose-100",
  violet: "bg-violet-50 text-violet-600 border-violet-100",
  indigo: "bg-indigo-50 text-indigo-600 border-indigo-100",
  slate: "bg-slate-100 text-slate-600 border-slate-200",
  sky: "bg-sky-50 text-sky-600 border-sky-100",
};

export function KpiCard({
  label,
  value,
  sublabel,
  trend,
  trendPositive = true,
  icon: Icon,
  accent = "blue",
  href,
  onClick,
  active = false,
  className = "",
}) {
  const interactive = Boolean(href || onClick);
  const content = (
    <div
      className={`group bg-white rounded-2xl border p-4 sm:p-5 transition-all duration-150 h-full flex flex-col justify-between ${
        active
          ? "border-blue-500 ring-2 ring-blue-500/15 shadow-card-hover"
          : "border-slate-200/80 shadow-card-subtle"
      } ${
        interactive
          ? "cursor-pointer hover:border-blue-300 hover:shadow-card-hover hover:-translate-y-0.5"
          : ""
      } ${className}`}
    >
      <div className="flex items-start justify-between gap-3">
        <span className="text-xs font-medium text-slate-500 leading-snug">
          {label}
        </span>
        {Icon && (
          <div
            className={`h-9 w-9 rounded-xl border flex items-center justify-center shrink-0 ${
              ACCENTS[accent] || ACCENTS.blue
            }`}
          >
            <Icon className="h-4 w-4" />
          </div>
        )}
      </div>

      <div className="mt-3 flex items-end justify-between gap-2">
        <div>
          <p className="text-2xl font-bold text-slate-900 tracking-tight leading-none">
            {value}
          </p>
          {sublabel && (
            <p className="text-[11px] text-slate-500 mt-1.5">{sublabel}</p>
          )}
        </div>
        {trend ? (
          <span
            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full whitespace-nowrap ${
              trendPositive
                ? "bg-emerald-50 text-emerald-700"
                : "bg-rose-50 text-rose-700"
            }`}
          >
            {trend}
          </span>
        ) : interactive ? (
          <ArrowUpRight className="h-4 w-4 text-slate-300 group-hover:text-blue-600 transition-colors shrink-0" />
        ) : null}
      </div>
    </div>
  );

  if (href) {
    return (
      <Link href={href} className="block h-full">
        {content}
      </Link>
    );
  }
  if (onClick) {
    return (
      <button type="button" onClick={onClick} className="block w-full text-left h-full">
        {content}
      </button>
    );
  }
  return content;
}
