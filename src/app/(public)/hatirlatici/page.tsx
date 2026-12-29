import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { ReminderManager } from "@/components/account/reminder-manager";
import { Button } from "@/components/ui/button";
import { auth } from "@/lib/auth";
import { dayToDate, storeToday } from "@/lib/commerce/dates";
import { nextOccurrence } from "@/lib/commerce/reminders";
import { formatDate, formatDeliveryDay } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Özel gün hatırlatıcısı",
  description: "Doğum günü ve yıl dönümlerini kaydedin, günü gelmeden e-postayla hatırlatalım.",
};

export default async function ReminderPage() {
  const session = await auth();
  if (!session?.user) {
    return (
      <div className="container-shop max-w-2xl py-14 lg:py-20">
        <h1 className="font-heading text-4xl font-semibold lg:text-5xl">Özel günleri siz değil, biz unutmayalım</h1>
        <p className="mt-4 text-lg text-slate-700">Doğum günlerini ve yıl dönümlerini hesabınıza kaydedin. Seçtiğiniz kadar gün önce e-postayla hatırlatırız, çiçeği rahat rahat seçersiniz.</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg"><Link href="/kayit?callbackUrl=/hatirlatici">Üye ol ve ekle</Link></Button>
          <Button asChild size="lg" variant="outline"><Link href="/giris?callbackUrl=/hatirlatici">Giriş yap</Link></Button>
        </div>
      </div>
    );
  }
  const today = storeToday();
  const reminders = (await prisma.reminder.findMany({ where: { userId: session.user.id } }))
    .map((reminder) => ({ reminder, next: nextOccurrence(reminder, today) }))
    .sort((a, b) => (a.next?.daysLeft ?? 9999) - (b.next?.daysLeft ?? 9999));
  return (
    <AccountShell title="Özel günlerim" text="Günü gelmeden e-postayla hatırlatırız.">
      <ReminderManager
        reminders={reminders.map(({ reminder, next }) => ({
          id: reminder.id, title: reminder.title, personName: reminder.personName, isActive: reminder.isActive,
          remindDaysBefore: reminder.remindDaysBefore, daysLeft: next?.daysLeft ?? null,
          date: next ? formatDeliveryDay(dayToDate(next.day)) : `${formatDate(reminder.eventDate)} (geçti)`,
        }))}
      />
    </AccountShell>
  );
}
