"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";

const supportSchema = z.object({
  subject: z.string().trim().min(2, "Konu seçin.").max(160),
  message: z.string().trim().min(10, "Mesajınız en az 10 karakter olmalı.").max(5000),
  orderNumber: z.string().trim().max(40).optional(),
});

export async function submitSupportMessage(input: z.input<typeof supportSchema>) {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Mesaj göndermek için giriş yapın." };
  const parsed = supportSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  if (!(await consumeRateLimit(`support:${session.user.id}`, 10, 60 * 60))) {
    return { success: false, error: RATE_LIMIT_MESSAGE };
  }
  const { subject, message, orderNumber } = parsed.data;
  await prisma.contactMessage.create({
    data: {
      userId: session.user.id,
      fullName: session.user.name ?? "Üye",
      email: session.user.email ?? "",
      subject: orderNumber ? `[Sipariş: ${orderNumber}] ${subject}` : subject,
      message,
    },
  });
  revalidatePath("/hesabim/mesajlar");
  return { success: true };
}
