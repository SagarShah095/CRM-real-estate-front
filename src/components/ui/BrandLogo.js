"use client";

export default function BrandLogo({
  compact = false,
  dark = false,
  subtitle = "",
  className = "",
}) {
  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <div className="h-9 w-9 rounded-lg bg-[#2563EB] flex items-center justify-center text-white shadow-brand shrink-0">
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <path
            d="M4 20V8.5L11 4V20H4Z"
            fill="currentColor"
            fillOpacity="0.98"
          />
          <path
            d="M12.5 20V9.5L20 12.5V20H12.5Z"
            fill="currentColor"
            fillOpacity="0.72"
          />
          <rect x="6.5" y="10" width="2" height="2" rx="0.4" fill="#2563EB" />
          <rect x="6.5" y="13.5" width="2" height="2" rx="0.4" fill="#2563EB" />
          <rect x="14.5" y="14" width="2.2" height="2" rx="0.4" fill="#2563EB" />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-tight">
          <span
            className={`text-[15px] font-extrabold tracking-wide uppercase whitespace-nowrap ${
              dark ? "text-white" : "text-slate-900"
            }`}
          >
            REALTY
            <span className={dark ? "text-[#3B82F6]" : "text-[#2563EB]"}>
              CRM
            </span>
          </span>
          {subtitle && (
            <span
              className={`text-[10px] font-medium tracking-wide whitespace-nowrap ${
                dark ? "text-slate-400" : "text-slate-500"
              }`}
            >
              {subtitle}
            </span>
          )}
        </div>
      )}
    </div>
  );
}
