const TIME_ZONE = "Europe/Istanbul";

// Tam sayılarda kuruş gösterilmez, küsuratlı tutar yuvarlanmadan yazılır.
export function formatCurrency(amount: number | string): string {
  const value = Number(amount);
  const digits = Number.isInteger(Math.round(value * 100) / 100) ? 0 : 2;
  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency: "TRY",
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(value);
}

const format = (date: Date | string, options: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("tr-TR", { timeZone: TIME_ZONE, ...options }).format(new Date(date));

export function formatDate(date: Date | string): string {
  return format(date, { day: "numeric", month: "long", year: "numeric" });
}

export function formatDateShort(date: Date | string): string {
  return format(date, { day: "2-digit", month: "2-digit", year: "numeric" });
}

/** "29 Aralık Salı" */
export function formatDeliveryDay(date: Date | string): string {
  return format(date, { day: "numeric", month: "long", weekday: "long" });
}

export function formatDateTime(date: Date | string): string {
  return format(date, { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

export function firstName(name: string | null | undefined): string {
  return name?.trim().split(/\s+/)[0] ?? "";
}
