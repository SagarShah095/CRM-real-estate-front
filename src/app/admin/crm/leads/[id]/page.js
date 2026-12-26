import LeadDetailView from "@/components/crm/LeadDetailView";

export const metadata = {
  title: "Lead Details | CRM Software",
  description: "View lead profile, timeline, notes, tasks, and site visit history.",
};

export default async function LeadDetailPage({ params }) {
  const { id } = await params;
  return <LeadDetailView leadId={id} />;
}
