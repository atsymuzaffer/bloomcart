"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { useSubmit } from "@/hooks/use-submit";
import { verifyEmail } from "@/lib/actions/auth";
import { unsubscribeFromNewsletter } from "@/lib/actions/newsletter";

/**
 * E-postadaki bağlantılar düğmeyle onaylanır; posta kutusu tarayıcıları
 * bağlantıyı kendiliğinden açıp tek kullanımlık anahtarı tüketemez.
 */
export function ConfirmLink({ kind, token }: { kind: "verify" | "unsubscribe"; token: string }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  const texts = kind === "verify"
    ? { button: "E-postamı doğrula", done: "E-posta adresiniz doğrulandı." }
    : { button: "Listeden çık", done: "Listeden çıktınız. Size artık kampanya e-postası göndermeyeceğiz." };
  if (result?.success) {
    return <div className="space-y-5"><FormMessage result={result} success={texts.done} /><Button asChild variant="outline"><Link href="/">Mağazaya dön</Link></Button></div>;
  }
  return (
    <form className="space-y-5" onSubmit={submit(() => (kind === "verify" ? verifyEmail(token) : unsubscribeFromNewsletter(token)), () => router.refresh())}>
      <FormMessage result={result} />
      <Button type="submit" size="lg" disabled={pending}>{texts.button}</Button>
    </form>
  );
}
