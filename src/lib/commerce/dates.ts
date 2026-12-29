/**
 * Teslimat günü hesapları. Sunucu UTC'de çalışsa da mağazanın günü
 * İstanbul saatine göre başlar ve biter.
 *
 * Takvim günleri "YYYY-MM-DD" olarak taşınır, veritabanına o günün
 * UTC gece yarısı olarak yazılır.
 */
export const STORE_TIME_ZONE = "Europe/Istanbul";
export const MAX_DELIVERY_DAYS_AHEAD = 60;

const partsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: STORE_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function storeParts(now: Date) {
  const parts = Object.fromEntries(partsFormatter.formatToParts(now).map((p) => [p.type, p.value]));
  return {
    day: `${parts.year}-${parts.month}-${parts.day}`,
    minutes: Number(parts.hour) * 60 + Number(parts.minute),
  };
}

/** İstanbul'a göre bugünün tarihi, "YYYY-MM-DD". */
export function storeToday(now = new Date()): string {
  return storeParts(now).day;
}

/** İstanbul'a göre gün başından bu yana geçen dakika. */
export function storeMinutes(now = new Date()): number {
  return storeParts(now).minutes;
}

export function addDays(day: string, amount: number): string {
  const date = dayToDate(day);
  date.setUTCDate(date.getUTCDate() + amount);
  return date.toISOString().slice(0, 10);
}

/** "YYYY-MM-DD" → veritabanına yazılan Date (UTC gece yarısı). */
export function dayToDate(day: string): Date {
  return new Date(`${day}T00:00:00.000Z`);
}

export function dateToDay(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function isValidDay(day: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return false;
  const date = dayToDate(day);
  return !Number.isNaN(date.getTime()) && dateToDay(date) === day;
}

/** İstanbul'daki bir takvim gününün başladığı an (Türkiye sabit UTC+3). */
export function storeDayStart(day: string): Date {
  return new Date(`${day}T00:00:00.000+03:00`);
}

/** "14:30" → 870. Biçim bozuksa null. */
export function timeToMinutes(time: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(time.trim());
  if (!match) return null;
  const minutes = Number(match[1]) * 60 + Number(match[2]);
  return Number(match[2]) < 60 && minutes <= 24 * 60 ? minutes : null;
}
