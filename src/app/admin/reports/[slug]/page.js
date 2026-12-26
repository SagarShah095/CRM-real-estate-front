import ReportDetailView from "@/components/reports/ReportDetailView";

export const metadata = {
  title: "Report Details | CRM Software",
  description: "Detailed real estate CRM analytics report with filters, charts, and CSV export.",
};

export default async function ReportDetailPage({ params }) {
  const { slug } = await params;
  return <ReportDetailView slug={slug} />;
}
