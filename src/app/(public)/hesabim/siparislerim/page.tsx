import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formatCurrency, formatDate } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { GiftNoteEditor } from "@/components/checkout/gift-note-editor";
import { getGiftNoteTemplates } from "@/lib/data/settings";
import { Sparkle, Lock } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Siparişlerim | Florist Commerce",
};

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Ödeme Bekleniyor",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  OUT_FOR_DELIVERY: "Teslimatta",
  DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi",
  REFUNDED: "İade Edildi",
};

export default async function OrdersPage() {
  const session = await auth();

  const [orders, templates] = await Promise.all([
    session?.user
      ? prisma.order.findMany({
          where: { userId: session.user.id },
          orderBy: { createdAt: "desc" },
          include: { items: true },
        })
      : [],
    getGiftNoteTemplates(),
  ]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Siparişlerim</h1>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border py-20 text-center text-muted-foreground">
          Henüz bir siparişiniz bulunmuyor.
        </div>
      ) : (
        <div className="flex flex-col gap-6">
          {orders.map((order) => {
            const isEditable = order.giftNoteEditableUntil
              ? new Date() <= order.giftNoteEditableUntil
              : false;

            return (
              <div key={order.id} className="rounded-2xl border border-border/60 bg-card p-5 space-y-4 shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-bold text-slate-900 font-mono">{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {formatDate(order.createdAt)} · Teslimat: {formatDate(order.deliveryDate)} ({order.deliveryTimeSlot})
                    </p>
                  </div>
                  <Badge variant="secondary" className="text-xs font-semibold">
                    {STATUS_LABELS[order.status] ?? order.status}
                  </Badge>
                </div>

                <div className="h-px bg-slate-100" />

                <ul className="flex flex-col gap-1.5 text-xs text-slate-700">
                  {order.items.map((item) => (
                    <li key={item.id} className="flex justify-between">
                      <span>{item.productNameSnapshot} × {item.quantity}</span>
                      <span className="font-mono text-slate-500">{formatCurrency(Number(item.unitPrice) * item.quantity)}</span>
                    </li>
                  ))}
                </ul>

                {/* Hediye Notu Bölümü */}
                {isEditable ? (
                  <div className="pt-2">
                    <GiftNoteEditor
                      orderNumber={order.orderNumber}
                      initialMessage={order.cardMessage}
                      giftNoteEditableUntil={order.giftNoteEditableUntil?.toISOString()}
                      templates={templates}
                      accessToken={order.orderAccessToken ?? undefined}
                    />
                  </div>
                ) : order.cardMessage ? (
                  <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                    <div className="flex items-center gap-1.5 text-slate-600 font-bold mb-1">
                      <Lock className="h-3.5 w-3.5 text-slate-400" />
                      <span>Hediye Kartı Notu (Kilitlendi):</span>
                    </div>
                    <p className="text-slate-800 italic">&quot;{order.cardMessage}&quot;</p>
                  </div>
                ) : null}

                <div className="flex justify-end text-sm font-bold text-slate-900 pt-2 border-t border-slate-100">
                  Toplam: {formatCurrency(Number(order.total))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

