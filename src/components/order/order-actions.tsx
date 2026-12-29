"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { requestOrderCancellation, updateOrderGiftNote } from "@/lib/actions/checkout";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

interface OrderRef {
  orderNumber: string;
  accessToken?: string;
}

/** Sipariş gerçekten oluştuğunda sepet, kart notu ve form taslağı temizlenir. */
export function ClearCartOnSuccess() {
  useEffect(() => {
    useCartStore.getState().clear();
    useUIStore.getState().setCardMessage("");
    sessionStorage.removeItem("checkout-draft");
  }, []);
  return null;
}

export function GiftNote({ order, message, sender, editableUntil }: { order: OrderRef; message: string; sender: string; editableUntil: string | null }) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(message);
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>();
  const [pending, startTransition] = useTransition();

  return (
    <div className="rounded-2xl bg-mist p-5 sm:p-7">
      <div className="gift-card mx-auto max-w-md p-6">
        {editing ? (
          <Textarea autoFocus aria-label="Kart notu" rows={4} maxLength={300} value={draft} onChange={(event) => setDraft(event.target.value)} className="resize-none rounded-none border-0 bg-transparent p-0 font-hand text-[1.75rem]! leading-[1.15] focus-visible:ring-0" />
        ) : (
          <p className="whitespace-pre-line font-hand text-[1.75rem] leading-[1.15]">{message || "Kart notu yazılmadı."}</p>
        )}
        <p className="mt-3 text-sm text-slate-600">{sender}</p>
      </div>
      {editableUntil && (
        <div className="mx-auto mt-4 flex max-w-md flex-wrap items-center gap-3">
          {editing ? (
            <>
              <Button
                disabled={pending}
                onClick={() => startTransition(async () => {
                  const result = await updateOrderGiftNote({ ...order, giftNote: draft });
                  setFeedback(result);
                  if (result.success) {
                    setEditing(false);
                    router.refresh();
                  }
                })}
              >
                Notu kaydet
              </Button>
              <Button variant="ghost" onClick={() => { setEditing(false); setDraft(message); }}>Vazgeç</Button>
            </>
          ) : (
            <>
              <Button variant="outline" onClick={() => setEditing(true)}>Notu değiştir</Button>
              <span className="text-sm text-slate-700">Saat {editableUntil} olana kadar değiştirebilirsiniz.</span>
            </>
          )}
        </div>
      )}
      {feedback && <p role="status" className="mx-auto mt-3 max-w-md font-medium">{feedback.error ?? feedback.message}</p>}
    </div>
  );
}

export function CancelRequest({ order, immediate }: { order: OrderRef; immediate: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [feedback, setFeedback] = useState<{ error?: string; message?: string }>();
  const [pending, startTransition] = useTransition();

  if (feedback?.message) return <p role="status" className="font-medium">{feedback.message}</p>;
  if (!open) return <Button variant="outline" onClick={() => setOpen(true)}>{immediate ? "Siparişi iptal et" : "İptal veya iade iste"}</Button>;
  return (
    <form
      className="space-y-3 rounded-2xl bg-secondary p-5"
      onSubmit={(event) => {
        event.preventDefault();
        startTransition(async () => {
          const result = await requestOrderCancellation({ ...order, reason });
          setFeedback(result);
          if (result.success) router.refresh();
        });
      }}
    >
      <label htmlFor="iptal-nedeni" className="block font-medium">{immediate ? "İptal nedeniniz" : "Ne oldu?"}</label>
      <Textarea id="iptal-nedeni" rows={3} maxLength={1000} value={reason} onChange={(event) => setReason(event.target.value)} className="bg-white" />
      {!immediate && <p className="text-sm text-muted-foreground">Talebinizi inceleyip e-postayla yanıtlarız. Onaylanırsa ücret ödeme yaptığınız karta ya da hesaba iade edilir.</p>}
      {feedback?.error && <p role="alert" className="text-sm font-medium text-destructive">{feedback.error}</p>}
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>{immediate ? "Siparişi iptal et" : "Talebi gönder"}</Button>
        <Button type="button" variant="ghost" onClick={() => setOpen(false)}>Vazgeç</Button>
      </div>
    </form>
  );
}
