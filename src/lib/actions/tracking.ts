"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { orderPath } from "@/lib/site";

const lastTenDigits = (phone: string | null) => (phone ?? "").replace(/\D/g, "").slice(-10);

/** React başarısız gönderimde formu boşaltır; yazılanlar geri verilir. */
export interface TrackingState { error: string; no: string; telefon: string }

/** Sipariş numarası ve siparişi verenin telefonu eşleşirse takip sayfasına yönlendirir. */
export async function findOrder(_previous: TrackingState | null, form: FormData): Promise<TrackingState> {
  const typed = { no: String(form.get("no") ?? "").slice(0, 40), telefon: String(form.get("telefon") ?? "").slice(0, 30) };
  const orderNumber = String(form.get("no") ?? "").trim().toUpperCase().slice(0, 40);
  const phone = lastTenDigits(String(form.get("telefon") ?? ""));
  if (!orderNumber || phone.length !== 10) return { ...typed, error: "Sipariş numarasını ve 10 haneli telefon numaranızı yazın." };
  if (!(await consumeRateLimit(`track:${await getClientIp()}`, 15, 15 * 60))) return { ...typed, error: RATE_LIMIT_MESSAGE };

  const order = await prisma.order.findUnique({ where: { orderNumber } });
  // Alıcının telefonu kabul edilmez: fiyatı ve göndereni öğrenebilirdi
  if (!order?.orderAccessToken || lastTenDigits(order.senderPhone) !== phone) {
    return { ...typed, error: "Bu bilgilerle eşleşen bir sipariş bulamadık. Siparişi verirken yazdığınız telefonu kullanın." };
  }
  redirect(orderPath(order.orderNumber, order.orderAccessToken));
}
