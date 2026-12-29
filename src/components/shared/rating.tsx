import { Star } from "@phosphor-icons/react/ssr";
import { cn } from "@/lib/utils";

export function Rating({ value, count, className }: { value: number; count?: number; className?: string }) {
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm", className)}>
      <span className="flex" aria-hidden>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} weight="fill" className={cn("size-4", star <= Math.round(value) ? "text-gold" : "text-slate-200")} />
        ))}
      </span>
      <span className="sr-only">5 üzerinden {value.toLocaleString("tr-TR")}</span>
      {count !== undefined && <span className="text-muted-foreground">{value.toLocaleString("tr-TR")} ({count})</span>}
    </span>
  );
}
