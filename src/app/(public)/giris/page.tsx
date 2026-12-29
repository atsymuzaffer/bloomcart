import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { auth } from "@/lib/auth";
import { safeCallbackUrl } from "@/lib/safe-redirect";

export const metadata: Metadata = { title: "Giriş yap", robots: { index: false } };

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ callbackUrl?: string }> }) {
  const [session, params] = await Promise.all([auth(), searchParams]);
  const callbackUrl = safeCallbackUrl(params.callbackUrl);
  if (session?.user) redirect(callbackUrl);
  return (
    <AuthShell title="Giriş yap" text={callbackUrl === "/checkout" ? "Siparişinizi tamamlamak için giriş yapın. Sepetiniz duruyor." : undefined}>
      <LoginForm callbackUrl={callbackUrl} />
    </AuthShell>
  );
}
