"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Textarea } from "@/components/ui/textarea";
import type { OrderStatus } from "@/generated/prisma/enums";
import { field, useSubmit, type SubmitResult } from "@/hooks/use-submit";
import { cancelOrderByStaff, markOrderAsPaid, rejectOrderRequest, updateOrderNotes, updateOrderStatus } from "@/lib/actions/admin/orders";
import { MANUAL_STATUSES } from "@/lib/commerce/status";

const NEXT_LABEL: Partial<Record<OrderStatus, string>> = {
  CONFIRMED: "Onayla", PREPARING: "Hazırlamaya başla", OUT_FOR_DELIVERY: "Yola çıkar", DELIVERED: "Teslim edildi",
};

export function OrderStatusControls({ orderId, status, awaitingPayment, canUpdate, canCancel, paidByCard, isPaid }: {
  orderId: string; status: OrderStatus; awaitingPayment: "manual" | "card" | null; canUpdate: boolean; canCancel: boolean; paidByCard: boolean; isPaid: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<SubmitResult | null>(null);
  const [cancelling, setCancelling] = useState(false);
  const cancel = useSubmit();
  const run = (action: () => Promise<SubmitResult>) => startTransition(async () => {
    const response = await action().catch(() => ({ success: false, error: "İşlem tamamlanamadı. Sayfayı yenileyip tekrar deneyin." }));
    setResult(response.success ? null : response);
    router.refresh();
  });
  if (status === "CANCELLED" || status === "REFUNDED") return null;
  const next = MANUAL_STATUSES[MANUAL_STATUSES.indexOf(status) + 1];

  return (
    <div className="space-y-4">
      {awaitingPayment === "card" && <p className="text-muted-foreground">Müşterinin kart ödemesi bekleniyor. Ödeme gelmezse sipariş kendiliğinden iptal olur.</p>}
      <div className="flex flex-wrap gap-2">
        {canUpdate && awaitingPayment === "manual" && <Button size="lg" disabled={pending} onClick={() => window.confirm("Ödemenin hesaba geçtiğini kontrol ettiniz mi?") && run(() => markOrderAsPaid(orderId))}>Ödemeyi onayla</Button>}
        {canUpdate && !awaitingPayment && next && <Button size="lg" disabled={pending} onClick={() => run(() => updateOrderStatus(orderId, next))}>{NEXT_LABEL[next]}</Button>}
        {canUpdate && !awaitingPayment && (
          <select aria-label="Başka bir duruma geçir" value="" disabled={pending} onChange={(event) => { const value = event.target.value as OrderStatus; run(() => updateOrderStatus(orderId, value)); }} className="h-12 rounded-full border border-input bg-white px-4">
            <option value="">Başka duruma geçir</option>
            {MANUAL_STATUSES.filter((value) => value !== status && value !== next).map((value) => <option key={value} value={value}>{NEXT_LABEL[value]}</option>)}
          </select>
        )}
        {canCancel && !cancelling && <Button size="lg" variant="outline" onClick={() => setCancelling(true)}>{isPaid ? "İptal et ve iade yap" : "Siparişi iptal et"}</Button>}
      </div>
      <FormMessage result={result} />
      {cancelling && (
        <form className="space-y-4 rounded-xl bg-secondary p-5" onSubmit={cancel.submit((data) => cancelOrderByStaff(orderId, field(data, "note"), data.get("manual") === "on"), () => { setCancelling(false); router.refresh(); })}>
          <Field label="Neden (müşteriye gönderilir)" htmlFor="cancel-note"><Textarea id="cancel-note" name="note" required className="bg-white" /></Field>
          {isPaid && (paidByCard
            ? <CheckboxField name="manual">İadeyi iyzico panelinden kendim yaptım, burada yalnızca kaydet</CheckboxField>
            : <CheckboxField name="manual" required>Ücreti müşterinin hesabına geri gönderdim</CheckboxField>)}
          <FormMessage result={cancel.result} />
          <div className="flex gap-2"><Button type="submit" variant="destructive" disabled={cancel.pending}>{isPaid ? "İptal et ve iade yap" : "Siparişi iptal et"}</Button><Button type="button" variant="ghost" onClick={() => setCancelling(false)}>Vazgeç</Button></div>
        </form>
      )}
    </div>
  );
}

export function RejectRequestForm({ requestId }: { requestId: string }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  return (
    <form className="space-y-3" onSubmit={submit((data) => rejectOrderRequest(requestId, field(data, "reply")), () => router.refresh())}>
      <Field label="Talebi reddedecekseniz açıklaması" htmlFor={`reply-${requestId}`}><Textarea id={`reply-${requestId}`} name="reply" required minLength={5} className="min-h-16" /></Field>
      <FormMessage result={result} />
      <Button type="submit" variant="outline" disabled={pending}>Talebi reddet ve bildir</Button>
    </form>
  );
}

export function OrderNotesForm({ orderId, cardMessage, adminNote }: { orderId: string; cardMessage: string; adminNote: string }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  return (
    <form className="space-y-4" onSubmit={submit((data) => updateOrderNotes(orderId, { adminNote: field(data, "adminNote"), cardMessage: field(data, "cardMessage") }), () => router.refresh())}>
      <Field label="Kart notu" htmlFor="cardMessage"><Textarea id="cardMessage" name="cardMessage" maxLength={300} defaultValue={cardMessage} /></Field>
      <Field label="Ekip notu (müşteri görmez)" htmlFor="adminNote"><Textarea id="adminNote" name="adminNote" maxLength={2000} defaultValue={adminNote} className="min-h-16" /></Field>
      <FormMessage result={result} success="Notlar kaydedildi." />
      <Button type="submit" variant="outline" disabled={pending}>Notları kaydet</Button>
    </form>
  );
}
