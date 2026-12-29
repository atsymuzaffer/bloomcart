import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ForgotPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Şifremi unuttum", robots: { index: false } };

export default function ForgotPasswordPage() {
  return (
    <AuthShell title="Şifrenizi yenileyin" text="Üye olduğunuz e-posta adresini yazın, yenileme bağlantısını gönderelim.">
      <ForgotPasswordForm />
    </AuthShell>
  );
}
