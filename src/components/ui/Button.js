"use client";

import { Loader2 } from "lucide-react";

const VARIANT_STYLES = {
  primary:
    "bg-[#1D4ED8] text-white hover:bg-[#1E40AF] active:bg-[#1E3A8A] border border-[#1D4ED8] shadow-xs",
  secondary:
    "bg-white text-slate-700 hover:bg-slate-50 active:bg-slate-100 border border-[#E2E8F0] shadow-xs",
  soft:
    "bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200/80",
  ghost:
    "bg-transparent text-slate-600 hover:bg-slate-100 hover:text-slate-900 border border-transparent",
  danger:
    "bg-rose-600 text-white hover:bg-rose-700 border border-rose-600 shadow-sm",
  dangerSoft:
    "bg-rose-50 text-rose-700 hover:bg-rose-100 border border-rose-200",
  success:
    "bg-emerald-600 text-white hover:bg-emerald-700 border border-emerald-600 shadow-sm",
};

const SIZE_STYLES = {
  xs: "px-2.5 py-1.5 text-[11px] gap-1.5 rounded-lg",
  sm: "px-3 py-2 text-xs gap-1.5 rounded-lg",
  md: "px-4 py-2 text-xs font-semibold gap-2 rounded-lg",
  lg: "px-5 py-2.5 text-sm font-semibold gap-2 rounded-lg",
  icon: "p-2 rounded-lg",
};

export default function Button({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  className = "",
  type = "button",
  ...props
}) {
  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={`inline-flex items-center justify-center font-semibold transition-all duration-150 cursor-pointer disabled:opacity-55 disabled:cursor-not-allowed whitespace-nowrap ${
        VARIANT_STYLES[variant] || VARIANT_STYLES.primary
      } ${SIZE_STYLES[size] || SIZE_STYLES.md} ${className}`}
      {...props}
    >
      {loading && <Loader2 className="h-3.5 w-3.5 animate-spin shrink-0" />}
      {children}
    </button>
  );
}
