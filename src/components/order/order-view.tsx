import Image from "next/image";
import { Check } from "@phosphor-icons/react/ssr";
import { CancelRequest, GiftNote } from "@/components/order/order-actions";
import { PAYMENT_PROVIDER_LABELS, PAYMENT_STATUS_LABELS, TRACKING_STEPS, canCustomerCancel } from "@/lib/commerce/status";
import type { CustomerOrder } from "@/lib/data/orders";
import { getPublicSiteSettings } from "@/lib/data/settings";
import { formatCurrency, formatDateTime, formatDeliveryDay } from "@/lib/format";
import { cn } from "@/lib/utils";

const STEP_TEXT: Record<string, string> = {
  PENDING: "Sipariş alındı",
  CONFIRMED: "Onaylandı",
  PREPARING: "Hazırlanıyor",
  OUT_FOR_DELIVERY: "Yola çıktı",
  DELIVERED: "Teslim edildi",
};

/** Teşekkür, sipariş takibi ve hesap sayfalarındaki ortak sipariş görünümü. */
export async function OrderView({ order, accessToken }: { order: CustomerOrder; accessToken?: string }) {
  const settings = await getPublicSiteSettings();
  const ref = { orderNumber: order.orderNumber, accessToken };
  const isClosed = order.status === "CANCELLED" || order.status === "REFUNDED";
  const address = order.addressSnapshot as { city?: string; district?: string; neighborhood?: string | null; addressLine?: string };
  const canEditNote = ["PENDING", "CONFIRMED"].includes(order.status) && order.giftNoteEditableUntil !== null && order.giftNoteEditableUntil > new Date();
  const awaitingTransfer = order.paymentProvider === "BANK_TRANSFER" && order.paymentStatus === "PENDING" && !isClosed;
  const openRequest = order.requests.find((request) => request.status === "OPEN");
  const rejected = order.requests.find((request) => request.status === "REJECTED");
  const row = "flex justify-between gap-4";

  return (
    <div className="grid gap-10 lg:grid-cols-[1fr_24rem] lg:items-start lg:gap-14">
      <div className="space-y-10">
        {isClosed ? (
          <div className="rounded-2xl bg-secondary p-6">
            <p className="font-heading text-xl font-semibold">{order.status === "REFUNDED" ? "Ücret iadesi yapıldı" : "Sipariş iptal edildi"}</p>
            {order.statusHistory.at(-1)?.note && <p className="mt-1 text-muted-foreground">{order.statusHistory.at(-1)!.note}</p>}
          </div>
        ) : (
          <Timeline order={order} />
        )}

        {awaitingTransfer && settings.bankTransferInfo && (
          <section className="rounded-2xl border border-warning bg-amber-50 p-6">
            <h2 className="font-heading text-xl font-semibold">Havale bilgileri</h2>
            <p className="mt-2 whitespace-pre-line text-lg">{settings.bankTransferInfo}</p>
            <p className="mt-3">Tutar: <strong>{formatCurrency(Number(order.total))}</strong>. Açıklamaya <strong className="select-all">{order.orderNumber}</strong> yazın.</p>
          </section>
        )}

        <section>
          <h2 className="mb-4 font-heading text-2xl font-semibold">Kart notu</h2>
          <GiftNote
            order={ref}
            message={order.cardMessage ?? ""}
            sender={order.isAnonymous ? "İsimsiz gönderiliyor" : (order.senderName ?? "")}
            editableUntil={canEditNote ? order.giftNoteEditableUntil!.toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", timeZone: "Europe/Istanbul" }) : null}
          />
        </section>

        {openRequest ? (
          <p className="rounded-2xl bg-secondary p-5">İptal/iade talebinizi {formatDateTime(openRequest.createdAt)} tarihinde aldık, inceliyoruz.</p>
        ) : (
          !isClosed && (
            <div className="space-y-4">
              {rejected?.reply && <p className="rounded-2xl bg-secondary p-5"><strong>Talebinize yanıtımız:</strong> {rejected.reply}</p>}
              <CancelRequest order={ref} immediate={order.paymentStatus !== "PAID" && canCustomerCancel(order.status)} />
            </div>
          )
        )}
      </div>

      <aside className="space-y-6 rounded-2xl bg-secondary p-6">
        <section>
          <h2 className="font-heading text-xl font-semibold">Teslimat</h2>
          <p className="mt-2 font-medium">{formatDeliveryDay(order.deliveryDate)}{order.deliveryTimeSlot && `, ${order.deliveryTimeSlot}`}</p>
          <p className="mt-1 text-slate-700">{order.recipientName}, {order.recipientPhone}</p>
          <p className="text-slate-700">{[address.neighborhood, address.addressLine, address.district, address.city].filter(Boolean).join(", ")}</p>
        </section>
        <section className="border-t border-border pt-5">
          <h2 className="font-heading text-xl font-semibold">Ürünler</h2>
          <ul className="mt-3 space-y-3">
            {order.items.map((item) => (
              <li key={item.id} className="flex items-center gap-3">
                <span className="relative aspect-4/5 w-12 shrink-0 overflow-hidden rounded-md bg-mist">
                  {item.imageSnapshot && <Image src={item.imageSnapshot} alt="" fill sizes="48px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-medium">{item.productNameSnapshot}</span>
                  <span className="text-sm text-muted-foreground">{item.quantity} adet{item.variantLabel && `, ${item.variantLabel}`}</span>
                </span>
                <span className="tabular-nums">{formatCurrency(Number(item.unitPrice) * item.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>
        <dl className="space-y-2 border-t border-border pt-5 tabular-nums">
          <div className={row}><dt>Ara toplam</dt><dd>{formatCurrency(Number(order.subtotal))}</dd></div>
          {Number(order.discount) > 0 && <div className={row}><dt>İndirim{order.couponCode && ` (${order.couponCode})`}</dt><dd>−{formatCurrency(Number(order.discount))}</dd></div>}
          <div className={row}><dt>Teslimat</dt><dd>{Number(order.deliveryFee) === 0 ? "Ücretsiz" : formatCurrency(Number(order.deliveryFee))}</dd></div>
          <div className={cn(row, "border-t border-border pt-3 text-lg font-semibold")}><dt>Toplam</dt><dd>{formatCurrency(Number(order.total))}</dd></div>
        </dl>
        <p className="text-sm text-muted-foreground">
          {PAYMENT_PROVIDER_LABELS[order.paymentProvider] ?? order.paymentProvider}
          {order.paymentProvider !== "TEST" && `: ${PAYMENT_STATUS_LABELS[order.paymentStatus].toLocaleLowerCase("tr-TR")}`}
        </p>
      </aside>
    </div>
  );
}

function Timeline({ order }: { order: CustomerOrder }) {
  const current = TRACKING_STEPS.indexOf(order.status);
  return (
    <ol className="space-y-0">
      {TRACKING_STEPS.map((step, index) => {
        const done = index <= current;
        const at = order.statusHistory.find((entry) => entry.status === step)?.createdAt;
        return (
          <li key={step} className="relative flex gap-4 pb-7 last:pb-0" aria-current={index === current ? "step" : undefined}>
            {index < TRACKING_STEPS.length - 1 && <span className={cn("absolute left-[0.9375rem] top-8 h-[calc(100%-2rem)] w-0.5", index < current ? "bg-primary" : "bg-border")} aria-hidden />}
            <span className={cn("grid size-8 shrink-0 place-items-center rounded-full border-2 border-border bg-white", done && "border-primary bg-primary text-white")} aria-hidden>
              {done && <Check className="size-4" weight="bold" />}
            </span>
            <div className="pt-0.5">
              <p className={cn("text-lg", index === current ? "font-semibold" : !done && "text-muted-foreground")}>{STEP_TEXT[step]}</p>
              {done && at && <p className="text-sm text-muted-foreground">{formatDateTime(at)}</p>}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
