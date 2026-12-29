import "server-only";
import { prisma } from "@/lib/prisma";
import { isEmailConfigured, sendEmail } from "@/lib/email";
import { getValidCouponCode } from "@/lib/data/coupons";
import { getAppUrl } from "@/lib/site";
import { formatDeliveryDay } from "@/lib/format";
import { dayToDate, storeToday } from "@/lib/commerce/dates";
import { nextOccurrence } from "@/lib/commerce/reminders";

/** Stoğa giren ürünler için bekleyen müşterilere haber verir. */
export async function notifyStockAlerts(): Promise<number> {
  if (!isEmailConfigured) return 0;
  const alerts = await prisma.stockAlert.findMany({
    where: { notifiedAt: null, variant: { stock: { gt: 0 }, product: { isActive: true } } },
    include: { variant: { include: { product: true } } },
    take: 200,
  });
  let sent = 0;
  for (const alert of alerts) {
    const { product } = alert.variant;
    const ok = await sendEmail({
      to: alert.email,
      subject: `${product.name} yeniden stokta`,
      heading: `${product.name} yeniden stokta`,
      paragraphs: ["Haber vermemizi istediğiniz ürün tekrar satışta. Stoklar sınırlı olabilir."],
      button: { label: "Ürüne git", url: `${getAppUrl()}/urun/${product.slug}` },
    });
    if (!ok) continue;
    await prisma.stockAlert.update({ where: { id: alert.id }, data: { notifiedAt: new Date() } });
    sent++;
  }
  return sent;
}

/** Yaklaşan özel günler için hatırlatma e-postası gönderir. */
export async function sendDueReminders(now = new Date()): Promise<number> {
  if (!isEmailConfigured) return 0;
  const today = storeToday(now);
  const [reminders, settings] = await Promise.all([
    prisma.reminder.findMany({ where: { isActive: true, user: { isActive: true } }, include: { user: true } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
  ]);
  const coupon = await getValidCouponCode(settings?.reminderCouponCode);

  let sent = 0;
  for (const reminder of reminders) {
    const occurrence = nextOccurrence(reminder, today);
    if (!occurrence || occurrence.daysLeft > reminder.remindDaysBefore) continue;
    if (reminder.lastNotifiedFor?.toISOString().slice(0, 10) === occurrence.day) continue;
    const when = occurrence.daysLeft === 0 ? "bugün" : occurrence.daysLeft === 1 ? "yarın" : `${occurrence.daysLeft} gün sonra`;
    const ok = await sendEmail({
      to: reminder.user.email,
      subject: `${reminder.title} ${when}`,
      heading: `${reminder.title} ${when}`,
      paragraphs: [
        `Merhaba ${reminder.user.name ?? ""}`.trim() + ",",
        `Kaydettiğiniz özel gün ${formatDeliveryDay(dayToDate(occurrence.day))}.`,
        ...(coupon ? [`Bu siparişte ${coupon} kupon kodunu kullanabilirsiniz.`] : []),
      ],
      button: { label: "Çiçek seç", url: `${getAppUrl()}/cicekler` },
      footnote: "Hatırlatmaları hesabınızdaki Hatırlatıcılar bölümünden kapatabilirsiniz.",
    });
    if (!ok) continue;
    await prisma.reminder.update({ where: { id: reminder.id }, data: { lastNotifiedFor: dayToDate(occurrence.day) } });
    sent++;
  }
  return sent;
}
