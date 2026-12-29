"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { field, useSubmit } from "@/hooks/use-submit";
import { resendVerificationEmail } from "@/lib/actions/auth";
import { changePassword, deleteAccount, updateProfile } from "@/lib/actions/user";
import { clearClientData } from "@/lib/client-data";

export function VerifyEmailBanner({ email }: { email: string }) {
  const { pending, result, submit } = useSubmit();
  return (
    <form className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-amber-50 p-5" onSubmit={submit(() => resendVerificationEmail())}>
      <p>{email} adresinizi henüz doğrulamadınız.</p>
      {result ? <FormMessage result={result} success="Bağlantıyı gönderdik." /> : <Button type="submit" variant="outline" disabled={pending}>Doğrulama bağlantısı gönder</Button>}
    </form>
  );
}

export function ProfileForm({ user }: { user: { name: string; email: string; phone: string; marketingConsent: boolean } }) {
  const { pending, result, submit } = useSubmit();
  return (
    <form className="max-w-xl space-y-5" onSubmit={submit((data) => updateProfile({ name: field(data, "name"), phone: field(data, "phone"), marketingConsent: data.get("marketing") === "on" }))}>
      <Field label="Ad soyad" htmlFor="name"><Input id="name" name="name" required defaultValue={user.name} autoComplete="name" /></Field>
      <Field label="E-posta" htmlFor="email" hint="Değiştirmek için bize mesaj gönderin."><Input id="email" value={user.email} readOnly disabled /></Field>
      <Field label="Telefon" htmlFor="phone"><Input id="phone" name="phone" type="tel" defaultValue={user.phone} autoComplete="tel" /></Field>
      <CheckboxField name="marketing" defaultChecked={user.marketingConsent}>Kampanya ve özel gün e-postaları almak istiyorum.</CheckboxField>
      <FormMessage result={result} success="Bilgileriniz kaydedildi." />
      <Button type="submit" disabled={pending}>Bilgileri kaydet</Button>
    </form>
  );
}

export function PasswordForm() {
  const { pending, result, submit } = useSubmit();
  return (
    <form
      className="max-w-xl space-y-5"
      // Şifre değişince tüm oturumlar kapanır; müşteri yeni şifresiyle girer
      onSubmit={submit((data) => changePassword({ currentPass: String(data.get("current")), newPass: String(data.get("next")) }), () => setTimeout(() => signOut({ callbackUrl: "/giris?callbackUrl=/hesabim" }), 1500))}
    >
      <Field label="Şu anki şifreniz" htmlFor="current"><Input id="current" name="current" type="password" required autoComplete="current-password" /></Field>
      <Field label="Yeni şifreniz" htmlFor="next" hint="En az 8 karakter. Diğer cihazlardaki oturumlar kapanır."><Input id="next" name="next" type="password" required minLength={8} autoComplete="new-password" /></Field>
      <FormMessage result={result} success="Şifreniz değişti. Yeni şifrenizle giriş yapmanız için sizi yönlendiriyoruz." />
      <Button type="submit" variant="outline" disabled={pending || result?.success}>Şifreyi değiştir</Button>
    </form>
  );
}

export function DeleteAccountForm() {
  const [open, setOpen] = useState(false);
  const { pending, result, submit } = useSubmit();
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>Hesabımı sil</Button>;
  return (
    <form className="max-w-xl space-y-5" onSubmit={submit((data) => deleteAccount(String(data.get("password"))), () => { clearClientData(); signOut({ callbackUrl: "/" }); })}>
      <Field label="Onaylamak için şifrenizi yazın" htmlFor="delete-password"><Input id="delete-password" name="password" type="password" required autoComplete="current-password" /></Field>
      <FormMessage result={result} success="Hesabınız silindi." />
      <div className="flex gap-2">
        <Button type="submit" variant="destructive" disabled={pending}>Hesabı kalıcı olarak sil</Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Vazgeç</Button>
      </div>
    </form>
  );
}
