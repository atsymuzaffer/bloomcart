"use server";

import { z } from "zod";
import { after } from "next/server";
import { hash } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { sendEmail } from "@/lib/email";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { getAppUrl } from "@/lib/site";
import { consumeAuthToken, createAuthToken } from "@/lib/tokens";
import { emailSchema, passwordSchema } from "@/lib/validation";
import { subscribeEmail } from "@/lib/newsletter";

export interface ActionResult {
  success: boolean;
  error?: string;
  message?: string;
}

const registerSchema = z.object({
  name: z.string().trim().min(2, "Adınızı ve soyadınızı yazın.").max(120),
  email: emailSchema,
  password: passwordSchema,
  phone: z.string().trim().max(20).optional(),
  marketingConsent: z.boolean().default(false),
  termsAccepted: z.literal(true, "Üyelik için sözleşmeyi onaylayın."),
});

export type RegisterInput = z.input<typeof registerSchema>;

async function sendVerificationEmail(user: { id: string; email: string; name: string | null }) {
  const token = await createAuthToken(user.id, "EMAIL_VERIFY", 48 * 60);
  await sendEmail({
    to: user.email,
    subject: "E-posta adresinizi doğrulayın",
    heading: "E-posta adresinizi doğrulayın",
    paragraphs: [`Merhaba ${user.name ?? ""},`.replace(" ,", ","), "Hesabınızı oluşturduk. Adresinizi doğrulamak için düğmeye basın."],
    button: { label: "Adresimi doğrula", url: `${getAppUrl()}/eposta-dogrula?anahtar=${token}` },
    footnote: "Bağlantı 48 saat geçerlidir. Bu hesabı siz açmadıysanız bu e-postayı yok sayın.",
  });
}

export async function registerUser(input: RegisterInput): Promise<ActionResult> {
  const parsed = registerSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const { password, email, name, phone, marketingConsent } = parsed.data;

  const ip = await getClientIp();
  if (!(await consumeRateLimit(`register:${ip}`, 10, 60 * 60))) return { success: false, error: RATE_LIMIT_MESSAGE };
  if (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } })) {
    return { success: false, error: "Bu e-posta adresiyle bir hesap var. Giriş yapabilir ya da şifrenizi yenileyebilirsiniz." };
  }

  const user = await prisma.user.create({
    data: { name, email, phone: phone || null, marketingConsent, passwordHash: await hash(password, 12) },
  });
  if (marketingConsent) await subscribeEmail(email, ip);
  after(() => sendVerificationEmail(user));
  return { success: true };
}

export async function resendVerificationEmail(): Promise<ActionResult> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Giriş yapmanız gerekiyor." };
  const user = await prisma.user.findUniqueOrThrow({ where: { id: session.user.id } });
  if (user.emailVerified) return { success: true, message: "Adresiniz zaten doğrulanmış." };
  if (!(await consumeRateLimit(`verify:${user.id}`, 3, 60 * 60))) return { success: false, error: RATE_LIMIT_MESSAGE };
  await sendVerificationEmail(user);
  return { success: true, message: `${user.email} adresine doğrulama bağlantısı gönderdik.` };
}

export async function verifyEmail(token: string): Promise<ActionResult> {
  const userId = await consumeAuthToken(token, "EMAIL_VERIFY");
  if (!userId) return { success: false, error: "Bağlantının süresi dolmuş ya da daha önce kullanılmış." };
  const user = await prisma.user.update({ where: { id: userId }, data: { emailVerified: new Date() } });
  // Üye olmadan verilen siparişler, adres doğrulanınca hesaba bağlanır
  await prisma.order.updateMany({
    where: { userId: null, customerEmail: { equals: user.email, mode: "insensitive" } },
    data: { userId },
  });
  return { success: true, message: "E-posta adresiniz doğrulandı." };
}

/** Hesabın var olup olmadığını belli etmemek için yanıt her zaman aynıdır. */
export async function requestPasswordReset(emailInput: string): Promise<ActionResult> {
  const parsed = emailSchema.safeParse(emailInput);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const email = parsed.data;
  const allowed =
    (await consumeRateLimit(`reset-ip:${await getClientIp()}`, 10, 60 * 60)) &&
    (await consumeRateLimit(`reset:${email}`, 3, 60 * 60));
  if (!allowed) return { success: false, error: RATE_LIMIT_MESSAGE };

  after(async () => {
    const user = await prisma.user.findFirst({
      where: { email: { equals: email, mode: "insensitive" }, isActive: true },
    });
    if (!user) return;
    const token = await createAuthToken(user.id, "PASSWORD_RESET", 60);
    await sendEmail({
      to: user.email,
      subject: "Şifrenizi yenileyin",
      heading: "Şifrenizi yenileyin",
      paragraphs: ["Hesabınız için şifre yenileme isteği aldık. Yeni şifre belirlemek için düğmeye basın."],
      button: { label: "Yeni şifre belirle", url: `${getAppUrl()}/sifre-yenile?anahtar=${token}` },
      footnote: "Bağlantı 1 saat geçerlidir. İsteği siz yapmadıysanız şifreniz değişmez.",
    });
  });
  return { success: true, message: "Bu adresle bir hesap varsa şifre yenileme bağlantısını gönderdik." };
}

export async function resetPassword(token: string, password: string): Promise<ActionResult> {
  const parsed = passwordSchema.safeParse(password);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  if (!(await consumeRateLimit(`reset-use:${await getClientIp()}`, 20, 60 * 60))) {
    return { success: false, error: RATE_LIMIT_MESSAGE };
  }
  const userId = await consumeAuthToken(token, "PASSWORD_RESET");
  if (!userId) return { success: false, error: "Bağlantının süresi dolmuş ya da daha önce kullanılmış. Yeni bağlantı isteyin." };

  const user = await prisma.user.update({
    where: { id: userId },
    data: { passwordHash: await hash(parsed.data, 12), sessionVersion: { increment: 1 } },
  });
  await prisma.rateLimit.deleteMany({ where: { key: `login:${user.email.toLowerCase()}` } });
  return { success: true, message: "Şifreniz değişti. Yeni şifrenizle giriş yapabilirsiniz." };
}
