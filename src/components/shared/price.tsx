import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";

export function Price({ price, compareAtPrice, className }: { price: number; compareAtPrice?: number | null; className?: string }) {
  return (
    <span className={cn("flex flex-wrap items-baseline gap-x-2 tabular-nums", className)}>
      <span className={cn("font-semibold", compareAtPrice && "text-accent")}>{formatCurrency(price)}</span>
      {compareAtPrice && (
        <>
          <span className="sr-only">önceki fiyat</span>
          <s className="text-[0.8em] text-muted-foreground">{formatCurrency(compareAtPrice)}</s>
        </>
      )}
    </span>
  );
}
