"use client";

import { Search, X } from "lucide-react";

const baseInput =
  "w-full rounded-lg border border-[#E2E8F0] bg-white px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#2563EB] focus:ring-2 focus:ring-blue-500/15 transition-all disabled:bg-slate-50 disabled:text-slate-500";

export function FormField({ label, required, error, hint, children, className = "" }) {
  return (
    <div className={className}>
      {label && (
        <label className="block text-xs font-semibold text-slate-700 mb-1.5">
          {label}
          {required && <span className="text-rose-500 ml-0.5">*</span>}
        </label>
      )}
      {children}
      {error && <p className="text-[11px] font-medium text-rose-600 mt-1">{error}</p>}
      {!error && hint && <p className="text-[11px] text-slate-400 mt-1">{hint}</p>}
    </div>
  );
}

export function Input({ className = "", error, ...props }) {
  return (
    <input
      className={`${baseInput} ${
        error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : ""
      } ${className}`}
      {...props}
    />
  );
}

export function Select({ className = "", options = [], placeholder, error, children, ...props }) {
  return (
    <select
      className={`${baseInput} cursor-pointer ${
        error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : ""
      } ${className}`}
      {...props}
    >
      {placeholder !== undefined && <option value="">{placeholder}</option>}
      {options.length > 0
        ? options.map((opt) => {
            const val = typeof opt === "string" ? opt : opt.value;
            const lbl = typeof opt === "string" ? opt : opt.label;
            return (
              <option key={val} value={val}>
                {lbl}
              </option>
            );
          })
        : children}
    </select>
  );
}

export function Textarea({ className = "", rows = 3, error, ...props }) {
  return (
    <textarea
      rows={rows}
      className={`${baseInput} resize-y ${
        error ? "border-rose-400 focus:border-rose-500 focus:ring-rose-500/15" : ""
      } ${className}`}
      {...props}
    />
  );
}

export function SearchInput({
  value,
  onChange,
  placeholder = "Search...",
  className = "",
}) {
  return (
    <div className={`relative ${className}`}>
      <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full pl-9 pr-8 py-2 rounded-xl border border-slate-200 bg-slate-50/70 focus:bg-white text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15 transition-all"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange("")}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
          aria-label="Clear search"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      )}
    </div>
  );
}
