import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { VerifyEmailBanner } from "@/components/account/profile-forms";
import { OrderList } from "@/components/order/order-list";
import { EmptyState } from "@/components/shared/empty-state";
import { dayToDate, storeToday } from "@/lib/commerce/dates";
import { nextOccurrence } from "@/lib/commerce/reminders";
import { requireCustomer } from "@/lib/customer";
import { isEmailConfigured } from "@/lib/email";
import { formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Hesabım", robots: { index: false } };

export default async function AccountPage() {
  const { id } = await requireCustomer("/hesabim");
  const [user, orders, reminders] = await Promise.all([
    prisma.user.findUniqueOrThrow({ where: { id } }),
    prisma.order.findMany({ where: { userId: id }, orderBy: { createdAt: "desc" }, take: 3, include: { items: true } }),
    prisma.reminder.findMany({ where: { userId: id, isActive: true } }),
  ]);
  const upcoming = reminders
    .map((reminder) => ({ ...reminder, next: nextOccurrence(reminder, storeToday()) }))
    .filter((reminder) => reminder.next !== null)
    .sort((a, b) => a.next!.daysLeft - b.next!.daysLeft)
    .slice(0, 3);
  const link = "font-semibold text-primary underline underline-offset-4";

  return (
    <AccountShell title={user.name ? `Merhaba ${user.name.split(" ")[0]}` : "Hesabım"}>
      <div className="space-y-12">
        {!user.emailVerified && isEmailConfigured && <VerifyEmailBanner email={user.email} />}
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-heading text-2xl font-semibold">Son siparişleriniz</h2>
            {orders.length > 0 && <Link href="/hesabim/siparislerim" className={link}>Tümünü gör</Link>}
          </div>
          {orders.length > 0 ? <OrderList orders={orders} /> : <EmptyState title="Henüz siparişiniz yok" text="İlk çiçeğinizi seçin, durumunu buradan izleyin." href="/cicekler" action="Çiçeklere bak" />}
        </section>
        <section>
          <div className="mb-4 flex items-baseline justify-between">
            <h2 className="font-heading text-2xl font-semibold">Yaklaşan özel günler</h2>
            <Link href="/hatirlatici" className={link}>{upcoming.length > 0 ? "Düzenle" : "Özel gün ekle"}</Link>
          </div>
          {upcoming.length > 0 ? (
            <ul className="divide-y divide-border border-y border-border">
              {upcoming.map((reminder) => (
                <li key={reminder.id} className="flex justify-between gap-4 py-4"><span className="font-medium">{reminder.title}</span><span className="text-muted-foreground">{formatDeliveryDay(dayToDate(reminder.next!.day))}</span></li>
              ))}
            </ul>
          ) : (
            <p className="text-lg text-muted-foreground">Doğum günü ve yıl dönümlerini ekleyin, günü gelmeden e-postayla haber verelim.</p>
          )}
        </section>
      </div>
    </AccountShell>
  );
}
