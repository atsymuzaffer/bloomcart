"use client";

import Link from "next/link";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { field, useSubmit } from "@/hooks/use-submit";

export async function signInWithPassword(email: string, password: string) {
  const result = await signIn("credentials", { email, password, redirect: false });
  return result?.error
    ? { success: false, error: "E-posta veya şifre hatalı. Çok sayıda deneme yaptıysanız 15 dakika bekleyin." }
    : { success: true };
}

export function LoginForm({ callbackUrl, showRegister = true }: { callbackUrl: string; showRegister?: boolean }) {
  const { pending, result, submit } = useSubmit();
  return (
    <form
      className="space-y-5"
      // Oturum bilgisi tüm sayfaya yansısın diye tam sayfa geçişi yapılır
      onSubmit={submit((data) => signInWithPassword(field(data, "email"), String(data.get("password") ?? "")), () => window.location.assign(callbackUrl))}
    >
      <Field label="E-posta" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      <Field label="Şifre" htmlFor="password"><Input id="password" name="password" type="password" required autoComplete="current-password" /></Field>
      <FormMessage result={result} />
      <Button type="submit" size="lg" className="w-full" disabled={pending || result?.success}>{pending ? "Giriş yapılıyor" : "Giriş yap"}</Button>
      <p className="flex flex-wrap justify-between gap-2">
        <Link href="/sifremi-unuttum" className="text-primary underline underline-offset-4">Şifremi unuttum</Link>
        {showRegister && <Link href={`/kayit?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-semibold text-primary underline underline-offset-4">Üye olun</Link>}
      </p>
    </form>
  );
}
