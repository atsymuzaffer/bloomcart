import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ConfirmLink } from "@/components/auth/confirm-link";

export const metadata: Metadata = { title: "E-posta doğrulama", robots: { index: false }, referrer: "no-referrer" };

export default async function VerifyEmailPage({ searchParams }: { searchParams: Promise<{ anahtar?: string }> }) {
  const { anahtar } = await searchParams;
  return (
    <AuthShell title="E-posta adresinizi doğrulayın">
      {anahtar ? <ConfirmLink kind="verify" token={anahtar} /> : <p className="text-lg">Bağlantı eksik. E-postadaki adresi tam olarak açın.</p>}
    </AuthShell>
  );
}
