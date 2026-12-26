import AdminLayout from "@/components/admin/AdminLayout";

export const metadata = {
  title: "CRM Software | Modern Real Estate CRM",
  description:
    "CRM Software workspace — Dashboard, Tasks, CRM, Channel Partners, Bookings, Campaigns, Accounts, Reports & Support.",
};

export default function Layout({ children }) {
  return <AdminLayout>{children}</AdminLayout>;
}
