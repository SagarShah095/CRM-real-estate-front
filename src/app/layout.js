import "./globals.css";
import { AuthProvider } from "@/context/AuthContext";
import { ToastProvider } from "@/context/ToastContext";
import { DemoDataProvider } from "@/context/DemoDataContext";
import QueryProvider from "@/providers/QueryProvider";

export const metadata = {
  title: "CRM Software | Real Estate CRM & SaaS Platform",
  description:
    "CRM Software — Multi-tenant Real Estate CRM with Super Admin client management portal and Client Admin workspace.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-brand-bg text-brand-text">
        <QueryProvider>
          <ToastProvider>
            <AuthProvider>
              <DemoDataProvider>{children}</DemoDataProvider>
            </AuthProvider>
          </ToastProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
