import "server-only";
import { after } from "next/server";
import { prisma } from "@/lib/prisma";
import { sendEmail } from "@/lib/email";
import { getValidCouponCode } from "@/lib/data/coupons";
import { getAppUrl } from "@/lib/site";
import { randomToken } from "@/lib/tokens";

export const unsubscribeUrl = (token: string) => `${getAppUrl()}/bulten/ayril?anahtar=${token}`;

export async function subscribeEmail(email: string, ip: string) {
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email } });
  if (existing && !existing.unsubscribedAt) return;
  const subscriber = await prisma.newsletterSubscriber.upsert({
    where: { email },
    create: { email, token: randomToken(), consentIp: ip },
    update: { unsubscribedAt: null, consentAt: new Date(), consentIp: ip },
  });

  after(async () => {
    const settings = await prisma.siteSettings.findUnique({ where: { id: "default" } });
    const coupon = await getValidCouponCode(settings?.newsletterCouponCode);
    await sendEmail({
      to: email,
      subject: "Bülten kaydınız tamam",
      heading: "Bülten kaydınız tamam",
      paragraphs: [
        "Yeni koleksiyonları ve kampanyaları size e-postayla haber vereceğiz.",
        ...(coupon ? [`Kupon kodunuz: ${coupon}`] : []),
      ],
      unsubscribeUrl: unsubscribeUrl(subscriber.token),
    });
  });
}
