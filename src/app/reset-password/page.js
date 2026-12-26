import { Suspense } from "react";
import AuthPosterShell from "@/components/auth/AuthPosterShell";
import ResetPasswordPage from "@/components/auth/ResetPasswordPage";

export const metadata = {
  title: "Reset Password | CRM Software",
  description: "Reset your CRM Software password.",
};

export default function Page() {
  return (
    <AuthPosterShell>
      <Suspense fallback={<div className="text-sm text-slate-500 text-center py-8">Loading...</div>}>
        <ResetPasswordPage />
      </Suspense>
    </AuthPosterShell>
  );
}
