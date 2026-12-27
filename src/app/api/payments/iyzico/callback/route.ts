import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { retrieveCheckoutForm } from "@/lib/iyzico";
import { sendOrderConfirmationEmail } from "@/lib/email";

export async function POST(request: NextRequest) {
  const formData = await request.formData();
  const token = formData.get("token")?.toString();

  const origin = request.nextUrl.origin;

  if (!token) {
    return NextResponse.redirect(`${origin}/checkout?error=payment-missing-token`, 303);
  }

  const payment = await prisma.payment.findFirst({
    where: { providerRef: token, provider: "IYZICO" },
    include: { order: { include: { items: true } } },
  });

  if (!payment) {
    return NextResponse.redirect(`${origin}/checkout?error=payment-not-found`, 303);
  }

  try {
    const result = await retrieveCheckoutForm({ token });
    const isSuccess = result.status === "success" && result.paymentStatus === "SUCCESS";

    await prisma.$transaction([
      prisma.payment.update({
        where: { id: payment.id },
        data: {
          status: isSuccess ? "PAID" : "FAILED",
          rawResponse: result as unknown as object,
        },
      }),
      prisma.order.update({
        where: { id: payment.orderId },
        data: {
          paymentStatus: isSuccess ? "PAID" : "FAILED",
          status: isSuccess ? "CONFIRMED" : "PENDING",
        },
      }),
    ]);

    if (isSuccess) {
      if (payment.order.customerEmail) {
        void sendOrderConfirmationEmail({
          to: payment.order.customerEmail,
          orderNumber: payment.order.orderNumber,
          recipientName: payment.order.recipientName,
          deliveryDate: payment.order.deliveryDate,
          deliveryTimeSlot: payment.order.deliveryTimeSlot ?? "",
          total: Number(payment.order.total),
          items: payment.order.items.map((item) => ({
            name: item.productNameSnapshot,
            quantity: item.quantity,
            unitPrice: Number(item.unitPrice),
          })),
        });
      }

      return NextResponse.redirect(
        `${origin}/checkout/tesekkurler?siparis=${payment.order.orderNumber}`,
        303
      );
    }

    return NextResponse.redirect(
      `${origin}/checkout?error=payment-failed&siparis=${payment.order.orderNumber}`,
      303
    );
  } catch (error) {
    console.error("iyzico callback hatası:", error);
    return NextResponse.redirect(`${origin}/checkout?error=payment-error`, 303);
  }
}
