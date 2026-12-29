"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { selectClass } from "@/components/shared/district-select";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { field, useSubmit } from "@/hooks/use-submit";
import { createReminder, deleteReminder, toggleReminder } from "@/lib/actions/reminders";

export interface ReminderRow { id: string; title: string; personName: string | null; date: string; daysLeft: number | null; remindDaysBefore: number; isActive: boolean }

export function ReminderManager({ reminders }: { reminders: ReminderRow[] }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  const [busy, startTransition] = useTransition();
  const add = (data: FormData) => createReminder({
    title: field(data, "title"), personName: field(data, "personName"), eventDate: field(data, "eventDate"),
    repeatsYearly: data.get("repeatsYearly") === "on", remindDaysBefore: Number(data.get("remindDaysBefore")),
  });
  return (
    <div className="space-y-10">
      {reminders.length > 0 && (
        <ul className="divide-y divide-border border-y border-border">
          {reminders.map((reminder) => (
            <li key={reminder.id} className="flex flex-wrap items-center gap-x-5 gap-y-2 py-4">
              <div className="min-w-0 flex-1">
                <p className="text-lg font-semibold">{reminder.title}{reminder.personName && <span className="font-normal text-muted-foreground"> ({reminder.personName})</span>}</p>
                <p className="text-muted-foreground">
                  {reminder.date}
                  {reminder.daysLeft !== null && (reminder.daysLeft === 0 ? ", bugün" : `, ${reminder.daysLeft} gün kaldı`)}
                  {reminder.isActive && (reminder.remindDaysBefore === 0 ? ". Aynı gün haber veririz." : `. ${reminder.remindDaysBefore} gün önce haber veririz.`)}
                </p>
              </div>
              <Switch aria-label={`${reminder.title} hatırlatması`} checked={reminder.isActive} disabled={busy} onCheckedChange={(checked) => startTransition(async () => { await toggleReminder(reminder.id, checked); router.refresh(); })} />
              <Button size="sm" variant="ghost" disabled={busy} onClick={() => window.confirm(`"${reminder.title}" silinsin mi?`) && startTransition(async () => { await deleteReminder(reminder.id); router.refresh(); })}>Sil</Button>
            </li>
          ))}
        </ul>
      )}
      <form className="max-w-2xl space-y-5 rounded-2xl bg-secondary p-6" onSubmit={submit(add, (form) => { form.reset(); router.refresh(); })}>
        <h2 className="font-heading text-2xl font-semibold">Özel gün ekle</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Hangi gün?" htmlFor="title"><Input id="title" name="title" required placeholder="Annemin doğum günü" /></Field>
          <Field label="Kimin için? (isteğe bağlı)" htmlFor="personName"><Input id="personName" name="personName" /></Field>
          <Field label="Tarih" htmlFor="eventDate"><Input id="eventDate" name="eventDate" type="date" required /></Field>
          <Field label="Ne zaman hatırlatalım?" htmlFor="remindDaysBefore">
            <select id="remindDaysBefore" name="remindDaysBefore" defaultValue="3" className={selectClass}>
              <option value="0">Aynı gün</option><option value="1">1 gün önce</option><option value="3">3 gün önce</option><option value="7">1 hafta önce</option><option value="14">2 hafta önce</option>
            </select>
          </Field>
        </div>
        <CheckboxField name="repeatsYearly" defaultChecked>Her yıl tekrarla</CheckboxField>
        <FormMessage result={result} success="Kaydettik. Günü gelmeden e-posta göndereceğiz." />
        <Button type="submit" disabled={pending}>Hatırlatıcı kur</Button>
      </form>
    </div>
  );
}
