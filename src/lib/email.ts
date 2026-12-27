import { Resend } from "resend";
import { formatCurrency, formatDate } from "@/lib/format";

export const isResendConfigured = Boolean(process.env.RESEND_API_KEY);

const resend = isResendConfigured ? new Resend(process.env.RESEND_API_KEY) : null;

const FROM_EMAIL = process.env.RESEND_FROM_EMAIL || "Florist Commerce <hello@example.com>";

interface OrderConfirmationInput {
  to: string;
  orderNumber: string;
  recipientName: string;
  deliveryDate: Date;
  deliveryTimeSlot: string;
  total: number;
  items: { name: string; quantity: number; unitPrice: number }[];
}

export async function sendOrderConfirmationEmail(input: OrderConfirmationInput) {
  if (!resend) {
    console.log(
      `[email] RESEND_API_KEY tanımlı değil, sipariş onayı gönderilmedi: ${input.orderNumber}`
    );
    return { success: false, skipped: true };
  }

  const itemsHtml = input.items
    .map(
      (item) =>
        `<tr><td style="padding:6px 0;">${item.name} × ${item.quantity}</td><td style="padding:6px 0;text-align:right;">${formatCurrency(item.unitPrice * item.quantity)}</td></tr>`
    )
    .join("");

  try {
    await resend.emails.send({
      from: FROM_EMAIL,
      to: input.to,
      subject: `Siparişiniz alındı — ${input.orderNumber}`,
      html: `
        <div style="font-family: sans-serif; max-width: 480px; margin: 0 auto;">
          <h1 style="font-size: 20px;">Siparişiniz Alındı!</h1>
          <p>Merhaba ${input.recipientName}, <strong>${input.orderNumber}</strong> numaralı siparişiniz oluşturuldu.</p>
          <p>Teslimat: ${formatDate(input.deliveryDate)} · ${input.deliveryTimeSlot}</p>
          <table style="width:100%; border-collapse: collapse; margin: 16px 0;">
            ${itemsHtml}
          </table>
          <p style="font-weight: 600;">Toplam: ${formatCurrency(input.total)}</p>
          <p style="color:#666; font-size: 13px;">Florist Commerce ekibi olarak siparişinizi özenle hazırlıyoruz.</p>
        </div>
      `,
    });
    return { success: true };
  } catch (error) {
    console.error("Sipariş onay e-postası gönderilemedi:", error);
    return { success: false };
  }
}
