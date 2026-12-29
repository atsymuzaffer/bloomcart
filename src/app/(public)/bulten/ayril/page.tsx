import type { Metadata } from "next";
import { AuthShell } from "@/components/auth/auth-shell";
import { ConfirmLink } from "@/components/auth/confirm-link";

export const metadata: Metadata = { title: "Listeden çık", robots: { index: false } };

export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ anahtar?: string }> }) {
  const { anahtar } = await searchParams;
  return (
    <AuthShell title="E-posta listesinden çıkın" text="Sipariş bildirimleri gelmeye devam eder.">
      {anahtar ? <ConfirmLink kind="unsubscribe" token={anahtar} /> : <p className="text-lg">Bağlantı eksik. E-postadaki adresi tam olarak açın.</p>}
    </AuthShell>
  );
}
