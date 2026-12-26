"use client";

import { Loader2 } from "lucide-react";
import BrandLogo from "@/components/ui/BrandLogo";

export default function PageLoader({ text = "Loading CRM Software..." }) {
  return (
    <div className="min-h-[360px] w-full flex flex-col items-center justify-center p-8 space-y-4">
      <BrandLogo compact />
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
        <Loader2 className="h-4 w-4 text-blue-600 animate-spin" />
        <span>{text}</span>
      </div>
    </div>
  );
}
