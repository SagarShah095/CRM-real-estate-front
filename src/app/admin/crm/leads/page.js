import { Suspense } from "react";
import LeadsView from "@/components/crm/LeadsView";
import PageLoader from "@/components/common/PageLoader";

export const metadata = {
  title: "CRM Leads | CRM Software",
  description: "Track leads, pipeline stages, follow-ups, and agent assignments.",
};

export default function AdminLeadsPage() {
  return (
    <Suspense fallback={<PageLoader text="Loading Leads..." />}>
      <LeadsView />
    </Suspense>
  );
}
