"use server";

import { prisma } from "@/lib/prisma";
import { subscribeEmail } from "@/lib/newsletter";
import { getValidCouponCode } from "@/lib/data/coupons";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { emailSchema } from "@/lib/validation";

export async function subscribeToNewsletter(
  emailInput: string,
  consent: boolean
): Promise<{ success: boolean; error?: string; couponCode?: string | null }> {
  const email = emailSchema.safeParse(emailInput);
  if (!email.success) return { success: false, error: email.error.issues[0].message };
  if (!consent) return { success: false, error: "E-posta gönderebilmemiz için onay kutusunu işaretleyin." };
  const ip = await getClientIp();
  if (!(await consumeRateLimit(`newsletter:${ip}`, 10, 60 * 60))) return { success: false, error: RATE_LIMIT_MESSAGE };

  await subscribeEmail(email.data, ip);
  const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
  return { success: true, couponCode: await getValidCouponCode(settings?.newsletterCouponCode) };
}

export async function unsubscribeFromNewsletter(token: string): Promise<{ success: boolean; error?: string }> {
  const subscriber = await prisma.newsletterSubscriber.findUnique({ where: { token } });
  if (!subscriber) return { success: false, error: "Bağlantı geçersiz." };
  await prisma.$transaction([
    prisma.newsletterSubscriber.update({ where: { id: subscriber.id }, data: { unsubscribedAt: new Date() } }),
    prisma.user.updateMany({
      where: { email: { equals: subscriber.email, mode: "insensitive" } },
      data: { marketingConsent: false },
    }),
  ]);
  return { success: true };
}
