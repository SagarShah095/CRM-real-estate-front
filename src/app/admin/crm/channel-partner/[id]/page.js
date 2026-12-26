import ChannelPartnerDetailView from "@/components/crm/ChannelPartnerDetailView";

export const metadata = {
  title: "Channel Partner Profile | CRM Software",
  description: "Detailed Channel Partner profile, contacts, linked leads, and activity log.",
};

export default async function ChannelPartnerDetailPage({ params }) {
  const { id } = await params;
  return <ChannelPartnerDetailView partnerId={id} />;
}
