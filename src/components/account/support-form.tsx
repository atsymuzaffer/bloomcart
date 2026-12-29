"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { selectClass } from "@/components/shared/district-select";
import { field, useSubmit } from "@/hooks/use-submit";
import { submitSupportMessage } from "@/lib/actions/support";

export function SupportForm({ orderNumbers }: { orderNumbers: string[] }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  return (
    <form
      className="space-y-4 rounded-2xl bg-secondary p-6"
      onSubmit={submit(
        (data) => submitSupportMessage({ subject: field(data, "subject"), message: field(data, "message"), orderNumber: field(data, "orderNumber") || undefined }),
        (form) => { form.reset(); router.refresh(); }
      )}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Konu" htmlFor="subject"><Input id="subject" name="subject" required minLength={2} maxLength={160} /></Field>
        <Field label="İlgili sipariş (isteğe bağlı)" htmlFor="orderNumber">
          <select id="orderNumber" name="orderNumber" className={selectClass}><option value="">Seçilmedi</option>{orderNumbers.map((no) => <option key={no}>{no}</option>)}</select>
        </Field>
      </div>
      <Field label="Mesajınız" htmlFor="message"><Textarea id="message" name="message" required minLength={10} maxLength={5000} /></Field>
      <FormMessage result={result} success="Mesajınızı aldık. Yanıtımız burada ve e-postanızda görünecek." />
      <Button type="submit" disabled={pending}>Mesajı gönder</Button>
    </form>
  );
}
