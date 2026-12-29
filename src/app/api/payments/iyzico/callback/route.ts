import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { settleIyzicoPayment } from "@/lib/commerce/orders";
import { getAppUrl } from "@/lib/site";

// iyzico ödeme formu tamamlanınca müşterinin tarayıcısı buraya POST eder.
// Sonuç formdan değil, iyzico'ya sorularak öğrenilir.
export async function POST(request: NextRequest) {
  const redirectTo = (path: string) => NextResponse.redirect(`${getAppUrl()}${path}`, 303);
  const token = (await request.formData()).get("token")?.toString();
  const payment = token
    ? await prisma.payment.findFirst({
        where: { providerRef: token, provider: "IYZICO" },
        select: { id: true, order: { select: { orderNumber: true, orderAccessToken: true } } },
      })
    : null;
  if (!payment) return redirectTo("/checkout?hata=odeme-bulunamadi");

  try {
    const result = await settleIyzicoPayment(payment.id);
    if (result === "failed") return redirectTo("/checkout?hata=odeme-basarisiz");
    const query = new URLSearchParams({
      siparis: payment.order.orderNumber,
      anahtar: payment.order.orderAccessToken ?? "",
    });
    return redirectTo(`/checkout/tesekkurler?${query}`);
  } catch (error) {
    // Sipariş açık kalır; zamanlanmış görev sonucu yeniden sorgular
    console.error("iyzico sonucu doğrulanamadı:", error);
    return redirectTo("/checkout?hata=odeme-dogrulanamadi");
  }
}
