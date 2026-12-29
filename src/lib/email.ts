import "server-only";
import { Resend } from "resend";
import { formatCurrency, formatDeliveryDay } from "@/lib/format";
import { escapeHtml } from "@/lib/content";
import { getAppUrl, orderPath } from "@/lib/site";
import { getPublicSiteSettings } from "@/lib/data/settings";

const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

export const isEmailConfigured = Boolean(resend);

interface EmailContent {
  to: string;
  subject: string;
  heading: string;
  /** Düz metin paragraflar; HTML'e kaçışlanarak yazılır. */
  paragraphs: string[];
  /** Güvenli olduğu bilinen hazır HTML (ör. sipariş tablosu). */
  html?: string;
  button?: { label: string; url: string };
  footnote?: string;
  unsubscribeUrl?: string;
}

export async function sendEmail(content: EmailContent): Promise<boolean> {
  if (!resend) {
    console.log(`[e-posta] RESEND_API_KEY tanımlı değil, gönderilmedi: ${content.subject}`);
    return false;
  }
  const settings = await getPublicSiteSettings();
  const p = (text: string) => `<p style="margin:0 0 14px;line-height:1.6">${escapeHtml(text)}</p>`;

  try {
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || `${settings.siteName} <${settings.email}>`,
      to: content.to,
      replyTo: settings.email,
      subject: content.subject,
      headers: content.unsubscribeUrl ? { "List-Unsubscribe": `<${content.unsubscribeUrl}>` } : undefined,
      html: `<!doctype html><html lang="tr"><body style="margin:0;background:#f3f1f8;padding:24px 12px;font-family:Arial,sans-serif;color:#1c2b25;font-size:15px">
<div style="max-width:560px;margin:0 auto;background:#fff;border-radius:12px;padding:32px">
<p style="margin:0 0 24px;font-size:18px;font-weight:700;color:#0f5c43">${escapeHtml(settings.siteName)}</p>
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3">${escapeHtml(content.heading)}</h1>
${content.paragraphs.map(p).join("")}${content.html ?? ""}
${content.button ? `<p style="margin:24px 0"><a href="${escapeHtml(content.button.url)}" style="display:inline-block;background:#0f5c43;color:#fff;text-decoration:none;padding:12px 22px;border-radius:8px;font-weight:700">${escapeHtml(content.button.label)}</a></p>` : ""}
${content.footnote ? `<p style="margin:0;font-size:13px;color:#5c6b64">${escapeHtml(content.footnote)}</p>` : ""}
</div>
<p style="max-width:560px;margin:16px auto 0;font-size:12px;color:#5c6b64;text-align:center">${escapeHtml(settings.companyName)}, ${escapeHtml(settings.phone)}${content.unsubscribeUrl ? `<br><a href="${escapeHtml(content.unsubscribeUrl)}" style="color:#5c6b64">E-posta listesinden çık</a>` : ""}</p>
</body></html>`,
    });
    if (error) throw new Error(error.message);
    return true;
  } catch (error) {
    console.error("E-posta gönderilemedi:", content.subject, error);
    return false;
  }
}

// ---------------------------------------------------------------------------
// Sipariş e-postaları
// ---------------------------------------------------------------------------

export interface OrderEmailData {
  orderNumber: string;
  orderAccessToken: string | null;
  customerEmail: string | null;
  senderName: string | null;
  recipientName: string;
  deliveryDate: Date;
  deliveryTimeSlot: string | null;
  subtotal: unknown;
  discount: unknown;
  deliveryFee: unknown;
  total: unknown;
  paymentProvider: string;
  items: { productNameSnapshot: string; variantLabel: string | null; quantity: number; unitPrice: unknown }[];
}

export type OrderEmailKind = "received" | "confirmed" | "on-the-way" | "delivered" | "cancelled" | "refunded";

function orderTable(order: OrderEmailData): string {
  const row = (label: string, value: string, bold = false) =>
    `<tr${bold ? ' style="font-weight:700"' : ""}><td style="padding:8px 0;border-top:1px solid #e4e0ee">${escapeHtml(label)}</td><td style="padding:8px 0;border-top:1px solid #e4e0ee;text-align:right;white-space:nowrap">${escapeHtml(value)}</td></tr>`;
  const items = order.items.map((item) =>
    row(
      `${item.quantity} × ${item.productNameSnapshot}${item.variantLabel ? ` (${item.variantLabel})` : ""}`,
      formatCurrency(Number(item.unitPrice) * item.quantity)
    )
  );
  const discount = Number(order.discount);
  const fee = Number(order.deliveryFee);
  return `<table style="width:100%;border-collapse:collapse;margin:8px 0 16px">${items.join("")}${
    discount > 0 ? row("Kupon indirimi", `-${formatCurrency(discount)}`) : ""
  }${row("Teslimat", fee === 0 ? "Ücretsiz" : formatCurrency(fee))}${row("Toplam", formatCurrency(Number(order.total)), true)}</table>`;
}

export async function sendOrderEmail(kind: OrderEmailKind, order: OrderEmailData, note?: string | null) {
  if (!order.customerEmail) return false;
  const delivery = `${formatDeliveryDay(order.deliveryDate)}${order.deliveryTimeSlot ? `, ${order.deliveryTimeSlot}` : ""}`;
  const greeting = order.senderName ? `Merhaba ${order.senderName},` : "Merhaba,";
  const texts: Record<OrderEmailKind, { subject: string; body: string[] }> = {
    received: {
      subject: "Siparişinizi aldık",
      body: [`${order.recipientName} için verdiğiniz siparişi aldık.`, `Teslimat: ${delivery}`],
    },
    confirmed: {
      subject: "Siparişiniz onaylandı",
      body: [`Ödemenizi aldık, ${order.recipientName} için siparişinizi hazırlamaya başlıyoruz.`, `Teslimat: ${delivery}`],
    },
    "on-the-way": {
      subject: "Siparişiniz yola çıktı",
      body: [`Çiçeğiniz ${order.recipientName} adına yola çıktı.`, `Teslimat: ${delivery}`],
    },
    delivered: {
      subject: "Siparişiniz teslim edildi",
      body: [
        `Çiçeğiniz ${order.recipientName} adına teslim edildi.`,
        "Hesabınızdaki değerlendirmeler bölümünden ürünü puanlayabilirsiniz.",
      ],
    },
    cancelled: { subject: "Siparişiniz iptal edildi", body: ["Siparişiniz iptal edildi."] },
    refunded: {
      subject: "Ücret iadeniz yapıldı",
      body: [
        `${formatCurrency(Number(order.total))} tutarındaki ödemeniz iade edildi.`,
        "İadenin hesabınıza yansıma süresi bankanıza göre değişir.",
      ],
    },
  };
  const settings = kind === "received" && order.paymentProvider === "BANK_TRANSFER" ? await getPublicSiteSettings() : null;
  const { subject, body } = texts[kind];

  return sendEmail({
    to: order.customerEmail,
    subject: `${subject} (${order.orderNumber})`,
    heading: subject,
    paragraphs: [
      greeting,
      ...body,
      ...(note ? [note] : []),
      ...(settings?.bankTransferInfo
        ? [`Havale açıklamasına ${order.orderNumber} yazın. Ödemeniz ulaşınca siparişiniz onaylanır.`, settings.bankTransferInfo]
        : []),
    ],
    html: orderTable(order),
    button: { label: "Siparişi görüntüle", url: getAppUrl() + orderPath(order.orderNumber, order.orderAccessToken) },
  });
}
