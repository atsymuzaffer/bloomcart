"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { field, useSubmit } from "@/hooks/use-submit";
import { requestPasswordReset, resetPassword } from "@/lib/actions/auth";

export function ForgotPasswordForm() {
  const { pending, result, submit } = useSubmit();
  return (
    <form className="space-y-5" onSubmit={submit((data) => requestPasswordReset(field(data, "email")))}>
      <Field label="E-posta" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      <FormMessage result={result} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>Yenileme bağlantısı gönder</Button>
    </form>
  );
}

export function ResetPasswordForm({ token }: { token: string }) {
  const { pending, result, submit } = useSubmit();
  if (result?.success) {
    return (
      <div className="space-y-5">
        <FormMessage result={result} />
        <Button asChild size="lg"><Link href="/giris">Giriş yap</Link></Button>
      </div>
    );
  }
  return (
    <form
      className="space-y-5"
      onSubmit={submit(async (data) => {
        const password = String(data.get("password") ?? "");
        if (password !== data.get("again")) return { success: false, error: "İki şifre aynı değil." };
        return resetPassword(token, password);
      })}
    >
      <Field label="Yeni şifre" htmlFor="password" hint="En az 8 karakter."><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <Field label="Yeni şifre (tekrar)" htmlFor="again"><Input id="again" name="again" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <FormMessage result={result} />
      <Button type="submit" size="lg" className="w-full" disabled={pending}>Şifreyi değiştir</Button>
    </form>
  );
}
