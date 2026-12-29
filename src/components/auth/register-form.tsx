"use client";

import Link from "next/link";
import { signInWithPassword } from "@/components/auth/login-form";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { field, useSubmit } from "@/hooks/use-submit";
import { registerUser } from "@/lib/actions/auth";

export function RegisterForm({ callbackUrl }: { callbackUrl: string }) {
  const { pending, result, submit } = useSubmit();
  const link = "underline underline-offset-4";

  const register = async (data: FormData) => {
    const email = field(data, "email");
    const password = String(data.get("password") ?? "");
    if (data.get("terms") !== "on") return { success: false, error: "Üye olmak için kullanım şartlarını onaylayın." };
    const created = await registerUser({
      name: field(data, "name"),
      email,
      phone: field(data, "phone"),
      password,
      termsAccepted: true,
      marketingConsent: data.get("marketing") === "on",
    });
    return created.success ? signInWithPassword(email, password) : created;
  };

  return (
    <form className="space-y-5" onSubmit={submit(register, () => window.location.assign(callbackUrl))}>
      <Field label="Ad soyad" htmlFor="name"><Input id="name" name="name" required minLength={2} autoComplete="name" /></Field>
      <Field label="E-posta" htmlFor="email"><Input id="email" name="email" type="email" required autoComplete="email" /></Field>
      <Field label="Telefon (isteğe bağlı)" htmlFor="phone"><Input id="phone" name="phone" type="tel" inputMode="tel" autoComplete="tel" placeholder="05XX XXX XX XX" /></Field>
      <Field label="Şifre" htmlFor="password" hint="En az 8 karakter."><Input id="password" name="password" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <CheckboxField name="terms" required>
        <Link href="/kullanim-sartlari" target="_blank" className={link}>Kullanım şartlarını</Link> kabul ediyorum,{" "}
        <Link href="/gizlilik-politikasi" target="_blank" className={link}>KVKK aydınlatma metnini</Link> okudum.
      </CheckboxField>
      <CheckboxField name="marketing">Kampanya ve özel gün e-postaları almak istiyorum (isteğe bağlı).</CheckboxField>
      <FormMessage result={result} />
      <Button type="submit" size="lg" className="w-full" disabled={pending || result?.success}>{pending ? "Hesap açılıyor" : "Hesap aç"}</Button>
      <p>Zaten üye misiniz? <Link href={`/giris?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="font-semibold text-primary underline underline-offset-4">Giriş yapın</Link></p>
    </form>
  );
}
