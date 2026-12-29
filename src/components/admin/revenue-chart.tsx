"use client";

import { useState } from "react";
import { dayToDate } from "@/lib/commerce/dates";
import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

const dayLabel = (day: string, weekday = false) =>
  dayToDate(day).toLocaleDateString("tr-TR", { day: "numeric", month: "short", ...(weekday ? { weekday: "long" } : {}), timeZone: "UTC" });

/** En büyük değeri okunur bir üst sınıra yuvarlar (1, 2, 5 × 10ⁿ). */
function niceMax(value: number) {
  if (value <= 0) return 100;
  const power = 10 ** Math.floor(Math.log10(value));
  return [1, 2, 5, 10].map((step) => step * power).find((step) => step >= value)!;
}

export function RevenueChart({ days }: { days: { day: string; value: number }[] }) {
  const [active, setActive] = useState<number | null>(null);
  const max = niceMax(Math.max(...days.map((d) => d.value)));
  const every = Math.ceil(days.length / 7);
  const shown = active === null ? null : days[active];
  return (
    <figure>
      <div className="relative flex gap-3" onPointerLeave={() => setActive(null)}>
        <div className="flex h-56 flex-col justify-between text-right text-sm tabular-nums text-muted-foreground" aria-hidden>
          {[max, max / 2, 0].map((tick) => <span key={tick} className="-my-2.5">{new Intl.NumberFormat("tr-TR").format(tick)}</span>)}
        </div>
        <div className="relative flex-1">
          <div className="absolute inset-0 flex h-56 flex-col justify-between" aria-hidden>{[0, 1, 2].map((line) => <span key={line} className="border-t border-border" />)}</div>
          <div className="relative flex h-56 items-end">
            {days.map((d, index) => (
              <button
                key={d.day}
                type="button"
                aria-label={`${dayLabel(d.day, true)}: ${formatCurrency(d.value)}`}
                onPointerEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                onBlur={() => setActive(null)}
                className="group flex h-full flex-1 items-end justify-center px-px outline-none"
              >
                <span className="block w-full max-w-6 rounded-t bg-emerald-600 group-hover:bg-emerald-800 group-focus-visible:bg-emerald-800" style={{ height: `${(d.value / max) * 100}%` }} />
              </button>
            ))}
          </div>
          <div className="mt-2 flex text-sm text-muted-foreground" aria-hidden>
            {days.map((d, index) => <span key={d.day} className="relative h-5 flex-1">{index % every === 0 && <span className={cn("absolute left-0 whitespace-nowrap", (index / every) % 2 === 1 && "max-sm:hidden")}>{dayLabel(d.day)}</span>}</span>)}
          </div>
          {shown && active !== null && (
            <div role="status" className="pointer-events-none absolute -top-4 z-10 whitespace-nowrap rounded-lg border border-border bg-white px-3 py-2 shadow-md" style={{ left: `${((active + 0.5) / days.length) * 100}%`, transform: `translateX(-${(active / Math.max(1, days.length - 1)) * 100}%)` }}>
              <span className="block font-semibold tabular-nums">{formatCurrency(shown.value)}</span><span className="text-sm text-muted-foreground">{dayLabel(shown.day, true)}</span>
            </div>
          )}
        </div>
      </div>
      <details className="mt-4"><summary className="cursor-pointer text-primary">Tablo olarak göster</summary>
        <table className="mt-2 w-full max-w-sm tabular-nums"><tbody>{days.map((d) => <tr key={d.day} className="border-b border-border"><th scope="row" className="py-1.5 text-left font-normal">{dayLabel(d.day, true)}</th><td className="text-right">{formatCurrency(d.value)}</td></tr>)}</tbody></table>
      </details>
    </figure>
  );
}
