import { dateToDay, dayToDate } from "./dates";

/** Özel günün bugün ya da sonrasındaki ilk tarihi. 29 Şubat, artık olmayan yıllarda 28 Şubat sayılır. */
export function nextOccurrence(
  reminder: { eventDate: Date; repeatsYearly: boolean },
  today: string
): { day: string; daysLeft: number } | null {
  const base = dateToDay(reminder.eventDate);
  let day = base;
  if (reminder.repeatsYearly) {
    const [, month, date] = base.split("-").map(Number);
    const inYear = (year: number) => {
      const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
      return dateToDay(new Date(Date.UTC(year, month - 1, Math.min(date, lastDay))));
    };
    const year = Number(today.slice(0, 4));
    day = inYear(year) >= today ? inYear(year) : inYear(year + 1);
  }
  if (day < today) return null;
  return { day, daysLeft: Math.round((dayToDate(day).getTime() - dayToDate(today).getTime()) / 86_400_000) };
}
