"use client";

import BrandLogo from "@/components/ui/BrandLogo";

export default function AuthPosterShell({ children }) {
  return (
    <div className="min-h-screen w-full bg-[#0F172A] relative flex items-center justify-center p-4 sm:p-6 overflow-hidden">
      {/* Subtle radial glow matching the royal blue + deep navy theme */}
      <div
        className="pointer-events-none absolute -top-40 -left-40 h-[420px] w-[420px] rounded-full opacity-20 blur-3xl"
        style={{ background: "radial-gradient(circle, #2563EB 0%, transparent 70%)" }}
      />
      <div
        className="pointer-events-none absolute -bottom-40 -right-40 h-[420px] w-[420px] rounded-full opacity-15 blur-3xl"
        style={{ background: "radial-gradient(circle, #3B82F6 0%, transparent 70%)" }}
      />

      {/* Single clean centered login bar / card */}
      <div className="relative z-10 w-full max-w-[420px]">
        <div className="flex justify-center mb-6">
          <BrandLogo dark />
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/20 shadow-2xl shadow-slate-950/50 p-7 sm:p-8">
          {children}
        </div>

        <p className="text-center text-[11px] text-slate-500 mt-5">
          © {new Date().getFullYear()} RealtyCRM. All rights reserved.
        </p>
      </div>
    </div>
  );
}
