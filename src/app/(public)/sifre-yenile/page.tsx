import type { Metadata } from "next";
import Link from "next/link";
import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/password-forms";

export const metadata: Metadata = { title: "Yeni şifre", robots: { index: false }, referrer: "no-referrer" };

export default async function ResetPasswordPage({ searchParams }: { searchParams: Promise<{ anahtar?: string }> }) {
  const { anahtar } = await searchParams;
  return (
    <AuthShell title="Yeni şifre belirleyin">
      {anahtar ? <ResetPasswordForm token={anahtar} /> : <p className="text-lg">Bağlantı eksik. <Link href="/sifremi-unuttum" className="text-primary underline underline-offset-4">Yeni bir bağlantı isteyin</Link>.</p>}
    </AuthShell>
  );
}
