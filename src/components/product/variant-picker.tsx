"use client";

import { formatCurrency } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { VariantOption } from "@/lib/data/catalog";

export function VariantPicker({ variants, value, onChange, name }: { variants: VariantOption[]; value: string; onChange: (id: string) => void; name: string }) {
  if (variants.length < 2) return null;
  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium">Boy</legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {variants.map((variant) => (
          <label
            key={variant.id}
            className={cn(
              "flex cursor-pointer items-center justify-between gap-3 rounded-lg border border-input px-4 py-3 has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring",
              variant.id === value && "border-primary bg-emerald-50 ring-1 ring-primary",
              variant.stock === 0 && "text-muted-foreground"
            )}
          >
            <input type="radio" name={name} value={variant.id} checked={variant.id === value} onChange={() => onChange(variant.id)} className="sr-only" />
            <span className="font-medium">
              {variant.label}
              {variant.stock === 0 && <span className="block text-sm font-normal">Tükendi</span>}
            </span>
            <span className="tabular-nums">{formatCurrency(variant.price)}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
