"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { dayToDate, isValidDay, storeToday } from "@/lib/commerce/dates";

const reminderSchema = z.object({
  title: z.string().trim().min(2, "Özel günün adını yazın.").max(120),
  personName: z.string().trim().max(120).optional(),
  eventDate: z.string().refine(isValidDay, "Geçerli bir tarih seçin."),
  repeatsYearly: z.boolean(),
  remindDaysBefore: z.number().int().min(0).max(30),
});

export type ReminderInput = z.input<typeof reminderSchema>;

export async function createReminder(input: ReminderInput): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Hatırlatıcı kurmak için giriş yapın." };
  const parsed = reminderSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const { eventDate, personName, ...data } = parsed.data;
  if (!data.repeatsYearly && eventDate < storeToday()) {
    return { success: false, error: "Geçmiş bir tarih için yıllık tekrarı açın." };
  }
  if ((await prisma.reminder.count({ where: { userId: session.user.id } })) >= 50) {
    return { success: false, error: "En fazla 50 hatırlatıcı kurabilirsiniz." };
  }
  await prisma.reminder.create({
    data: { ...data, personName: personName || null, eventDate: dayToDate(eventDate), userId: session.user.id },
  });
  revalidatePath("/hatirlatici");
  return { success: true };
}

export async function toggleReminder(id: string, isActive: boolean) {
  const session = await auth();
  if (!session?.user) return { success: false };
  await prisma.reminder.updateMany({ where: { id, userId: session.user.id }, data: { isActive } });
  revalidatePath("/hatirlatici");
  return { success: true };
}

export async function deleteReminder(id: string) {
  const session = await auth();
  if (!session?.user) return { success: false };
  await prisma.reminder.deleteMany({ where: { id, userId: session.user.id } });
  revalidatePath("/hatirlatici");
  return { success: true };
}
