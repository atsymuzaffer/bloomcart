"use client";

import { useRef, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SlidersHorizontal } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface FilterPanelProps {
  basePath: string;
  query?: string;
  total: number;
  sort: string;
  sortOptions: Record<string, string>;
  flowers: string[];
  flowerOptions: string[];
  min?: number;
  max?: number;
  inStock: boolean;
  activeCount: number;
  clearHref: string;
}

export function FilterPanel(props: FilterPanelProps) {
  const { basePath, query, total, sort, sortOptions, flowers, flowerOptions, min, max, inStock, activeCount, clearHref } = props;
  const router = useRouter();
  const form = useRef<HTMLFormElement>(null);
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  const apply = () => {
    if (!form.current) return;
    const params = new URLSearchParams();
    for (const [key, value] of new FormData(form.current)) {
      if (value && !(key === "sirala" && value === "onerilen")) params.append(key, String(value));
    }
    startTransition(() => router.push(params.size > 0 ? `${basePath}?${params}` : basePath, { scroll: false }));
  };

  return (
    // Adres değişince (filtre kaldırma, geri tuşu) alanlar yeni değerlerle yeniden kurulur
    <form
      key={JSON.stringify([sort, flowers, min, max, inStock, query])}
      ref={form}
      action={basePath}
      className="mb-8"
      onSubmit={(event) => { event.preventDefault(); apply(); }}
    >
      {query && <input type="hidden" name="q" value={query} />}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button type="button" variant="outline" aria-expanded={open} aria-controls="filtreler" onClick={() => setOpen(!open)}>
          <SlidersHorizontal className="size-5" /> Filtrele{activeCount > 0 && ` (${activeCount})`}
        </Button>
        <p className={cn("order-last w-full text-muted-foreground sm:order-none sm:w-auto sm:flex-1", pending && "opacity-50")} role="status">{total} ürün</p>
        <label className="flex items-center gap-2">
          <span className="sr-only">Sırala</span>
          <select name="sirala" defaultValue={sort} onChange={apply} className="h-10 rounded-full border border-input bg-white px-4 text-sm font-medium">
            {Object.entries(sortOptions).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
        </label>
      </div>

      <div id="filtreler" hidden={!open} className="mt-4 rounded-2xl bg-secondary p-5 sm:p-6">
        <div className="grid gap-6 md:grid-cols-[1fr_auto_auto] md:gap-12">
          {flowerOptions.length > 1 && (
            <fieldset>
              <legend className="mb-2 font-semibold">Çiçek türü</legend>
              <div className="flex flex-wrap gap-2">
                {flowerOptions.map((flower) => (
                  <label key={flower} className="cursor-pointer rounded-full border border-input bg-white px-4 py-2 has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
                    <input type="checkbox" name="cicek" value={flower} defaultChecked={flowers.includes(flower)} className="sr-only" />
                    {flower}
                  </label>
                ))}
              </div>
            </fieldset>
          )}
          <fieldset>
            <legend className="mb-2 font-semibold">Fiyat (TL)</legend>
            <div className="flex items-center gap-2">
              <Input name="min" type="number" min={0} inputMode="numeric" placeholder="En az" aria-label="En az fiyat" defaultValue={min} className="w-28" />
              <span aria-hidden>–</span>
              <Input name="max" type="number" min={0} inputMode="numeric" placeholder="En çok" aria-label="En çok fiyat" defaultValue={max} className="w-28" />
            </div>
          </fieldset>
          <fieldset>
            <legend className="mb-2 font-semibold">Stok</legend>
            <label className="flex h-11 items-center gap-2.5">
              <input type="checkbox" name="stok" value="1" defaultChecked={inStock} className="size-5 accent-primary" /> Yalnızca stoktakiler
            </label>
          </fieldset>
        </div>
        <div className="mt-6 flex gap-3">
          <Button type="submit" disabled={pending}>Uygula</Button>
          {activeCount > 0 && <Button asChild variant="ghost"><Link href={clearHref} scroll={false}>Filtreleri kaldır</Link></Button>}
        </div>
      </div>
    </form>
  );
}
