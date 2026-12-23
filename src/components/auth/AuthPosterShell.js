"use client";

import Image from "next/image";
import BrandLogo from "@/components/ui/BrandLogo";
import { Users, CalendarCheck, ShieldCheck } from "lucide-react";

const HIGHLIGHTS = [
  { icon: Users, label: "Leads, Deals & Channel Partners" },
  { icon: CalendarCheck, label: "Tasks, Site Visits & Smart Calendar" },
  { icon: ShieldCheck, label: "Client Admin & Super Admin Console" },
];

export default function AuthPosterShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#F1F5F9] flex items-center justify-center p-4 sm:p-6 lg:p-10">
      <div className="w-full max-w-[1040px] bg-white rounded-3xl border border-slate-200/80 shadow-2xl shadow-slate-300/40 overflow-hidden grid grid-cols-1 lg:grid-cols-12 min-h-[620px]">
        {/* Left Visual Poster Panel */}
        <div className="hidden lg:flex lg:col-span-6 relative flex-col justify-between p-10 text-white overflow-hidden bg-slate-900">
          <Image
            src="/images/login-poster.jpg"
            alt="Modern real estate skyline architecture"
            fill
            priority
            sizes="(max-width: 1024px) 0px, 520px"
            className="object-cover scale-[1.01]"
          />
          {/* Clean readable gradient scrim */}
          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-blue-950/45 to-slate-950/55" />

          {/* Top Brand */}
          <div className="relative z-10">
            <BrandLogo dark subtitle="Real Estate SaaS Platform" />
          </div>

          {/* Bottom Value Prop */}
          <div className="relative z-10 space-y-5">
            <div className="space-y-2.5">
              <span className="inline-flex items-center px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-[11px] font-semibold tracking-wide text-blue-100">
                All-in-One Real Estate CRM
              </span>
              <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-white">
                Manage every lead, site visit, and client company in one place.
              </h2>
              <p className="text-sm text-slate-200/90 leading-relaxed max-w-md">
                Purpose-built workspace for sales teams and SaaS administrators
                to track pipelines, bookings, payments, and analytics.
              </p>
            </div>

            <div className="space-y-2.5 pt-2 border-t border-white/15">
              {HIGHLIGHTS.map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 text-xs font-medium text-slate-100"
                >
                  <span className="h-7 w-7 rounded-lg bg-blue-600/80 backdrop-blur-sm flex items-center justify-center shrink-0">
                    <Icon className="h-3.5 w-3.5 text-white" />
                  </span>
                  <span>{label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Form Panel */}
        <div className="lg:col-span-6 flex flex-col justify-center p-6 sm:p-10 lg:p-12 bg-white">
          <div className="w-full max-w-[390px] mx-auto">{children}</div>
        </div>
      </div>
    </div>
  );
}
