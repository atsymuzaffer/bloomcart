"use server";

import { z } from "zod";
import { compare, hash } from "bcryptjs";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { subscribeEmail } from "@/lib/newsletter";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { recalculateRating } from "@/lib/reviews";
import { passwordSchema } from "@/lib/validation";

type Result = { success: boolean; error?: string };

const profileSchema = z.object({
  name: z.string().trim().min(2, "Adınızı ve soyadınızı yazın.").max(120),
  phone: z.string().trim().max(20).optional(),
  marketingConsent: z.boolean().default(false),
});

export async function updateProfile(input: z.input<typeof profileSchema>): Promise<Result> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Giriş yapmanız gerekiyor." };
  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };

  const { name, phone, marketingConsent } = parsed.data;
  const user = await prisma.user.update({
    where: { id: session.user.id },
    data: { name, phone: phone || null, marketingConsent },
  });
  if (marketingConsent) {
    await subscribeEmail(user.email.toLowerCase(), await getClientIp());
  } else {
    await prisma.newsletterSubscriber.updateMany({
      where: { email: user.email.toLowerCase(), unsubscribedAt: null },
      data: { unsubscribedAt: new Date() },
    });
  }
  revalidatePath("/hesabim", "layout");
  return { success: true };
}

/** Şifreyi doğrular; deneme sayısı sınırlıdır. Sorun yoksa kullanıcıyı döner. */
async function checkCurrentPassword(password: string) {
  const session = await auth();
  if (!session?.user) return { error: "Giriş yapmanız gerekiyor." };
  if (!(await consumeRateLimit(`password:${session.user.id}`, 5, 15 * 60))) return { error: RATE_LIMIT_MESSAGE };
  const user = await prisma.user.findUnique({ where: { id: session.user.id } });
  if (!user?.passwordHash || !(await compare(password, user.passwordHash))) return { error: "Mevcut şifreniz yanlış." };
  return { user };
}

/** Başarılı olunca diğer cihazlardaki oturumlar kapanır; istemci yeni şifreyle yeniden giriş yapar. */
export async function changePassword(data: { currentPass: string; newPass: string }): Promise<Result> {
  const parsed = passwordSchema.safeParse(data.newPass);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const { user, error } = await checkCurrentPassword(data.currentPass);
  if (!user) return { success: false, error };
  await prisma.user.update({
    where: { id: user.id },
    data: { passwordHash: await hash(parsed.data, 12), sessionVersion: { increment: 1 } },
  });
  return { success: true };
}

/** KVKK kapsamında hesabı siler. Yasal saklama süresi olan sipariş kayıtları hesaptan ayrılır. */
export async function deleteAccount(password: string): Promise<Result> {
  const { user, error } = await checkCurrentPassword(password);
  if (!user) return { success: false, error };
  if (user.role !== "CUSTOMER") return { success: false, error: "Yönetici hesapları buradan silinemez." };

  const reviews = await prisma.review.findMany({ where: { userId: user.id }, select: { productId: true } });
  await prisma.$transaction([
    prisma.order.updateMany({ where: { userId: user.id }, data: { userId: null, addressId: null } }),
    prisma.newsletterSubscriber.deleteMany({ where: { email: user.email.toLowerCase() } }),
    prisma.user.delete({ where: { id: user.id } }),
  ]);
  for (const productId of new Set(reviews.map((r) => r.productId))) await recalculateRating(productId);
  return { success: true };
}
