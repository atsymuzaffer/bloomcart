"use client";

import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { field, useSubmit } from "@/hooks/use-submit";
import { submitCorporateRequest } from "@/lib/actions/requests";

export function CorporateForm() {
  const { pending, result, submit } = useSubmit();
  if (result?.success) return <p role="status" className="rounded-2xl bg-emerald-50 p-8 text-lg">Talebinizi aldık. Teklif için sizi arayacağız.</p>;
  return (
    <form className="space-y-5" onSubmit={submit((data) => submitCorporateRequest({ company: field(data, "company"), contactName: field(data, "contactName"), email: field(data, "email"), phone: field(data, "phone"), details: field(data, "details") }))}>
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Şirket" htmlFor="company"><Input id="company" name="company" required autoComplete="organization" /></Field>
        <Field label="Yetkili adı soyadı" htmlFor="contactName"><Input id="contactName" name="contactName" required autoComplete="name" /></Field>
        <Field label="E-posta" htmlFor="corporate-email"><Input id="corporate-email" name="email" type="email" required autoComplete="email" /></Field>
        <Field label="Telefon" htmlFor="corporate-phone"><Input id="corporate-phone" name="phone" type="tel" required autoComplete="tel" /></Field>
      </div>
      <Field label="Ne planlıyorsunuz?" htmlFor="details" hint="Yaklaşık adet, tarih ve teslimat adresi teklifi hızlandırır."><Textarea id="details" name="details" rows={6} /></Field>
      <FormMessage result={result} />
      <Button type="submit" size="lg" disabled={pending}>Teklif iste</Button>
    </form>
  );
}
