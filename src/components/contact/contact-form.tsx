"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { field, useSubmit } from "@/hooks/use-submit";
import { submitContactMessage } from "@/lib/actions/settings";

export function ContactForm() {
  const { pending, result, submit } = useSubmit();
  if (result?.success) return <p role="status" className="rounded-2xl bg-emerald-50 p-8 text-lg">Mesajınızı aldık. E-posta adresinize yanıt vereceğiz.</p>;
  return (
    <form className="space-y-5" onSubmit={submit((data) => submitContactMessage({ fullName: field(data, "fullName"), email: field(data, "email"), phone: field(data, "phone"), subject: field(data, "subject"), message: field(data, "message") }))}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Adınız soyadınız" htmlFor="fullName"><Input id="fullName" name="fullName" required autoComplete="name" /></Field>
        <Field label="E-posta" htmlFor="contact-email"><Input id="contact-email" name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Telefon (isteğe bağlı)" htmlFor="contact-phone"><Input id="contact-phone" name="phone" type="tel" autoComplete="tel" /></Field>
        <Field label="Konu" htmlFor="contact-subject"><Input id="contact-subject" name="subject" /></Field>
      </div>
      <Field label="Mesajınız" htmlFor="contact-message" hint="Bir siparişle ilgiliyse sipariş numarasını da yazın."><Textarea id="contact-message" name="message" required minLength={10} rows={6} /></Field>
      <FormMessage result={result} />
      <Button type="submit" size="lg" disabled={pending}>Mesajı gönder</Button>
    </form>
  );
}
