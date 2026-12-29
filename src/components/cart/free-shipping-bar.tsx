import { formatCurrency } from "@/lib/format";

export function FreeShippingBar({ subtotal, threshold }: { subtotal: number; threshold: number }) {
  if (threshold <= 0) return null;
  const remaining = threshold - subtotal;
  return (
    <div className="text-sm">
      <p>
        {remaining <= 0 ? "Bu siparişte teslimat ücretsiz." : `${formatCurrency(remaining)} daha ekleyin, teslimat ücretsiz olsun.`}
      </p>
      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-emerald-100" aria-hidden>
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${Math.min(100, (subtotal / threshold) * 100)}%` }} />
      </div>
    </div>
  );
}
