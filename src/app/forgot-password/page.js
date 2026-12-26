import AuthPosterShell from "@/components/auth/AuthPosterShell";
import ForgotPasswordPage from "@/components/auth/ForgotPasswordPage";

export const metadata = {
  title: "Forgot Password | CRM Software",
  description: "Recover access to your CRM Software account.",
};

export default function Page() {
  return (
    <AuthPosterShell>
      <ForgotPasswordPage />
    </AuthPosterShell>
  );
}
