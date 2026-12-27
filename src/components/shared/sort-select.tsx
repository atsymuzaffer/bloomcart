"use client";

import { useRouter, useSearchParams } from "next/navigation";

export function SortSelect() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const currentSort = searchParams.get("sort") ?? "newest";

  return (
    <div className="flex items-center gap-2 text-sm">
      <label htmlFor="sort" className="text-muted-foreground">
        Sırala:
      </label>
      <select
        id="sort"
        defaultValue={currentSort}
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm"
        onChange={(e) => {
          const params = new URLSearchParams(searchParams.toString());
          params.set("sort", e.target.value);
          router.push(`?${params.toString()}`);
        }}
      >
        <option value="newest">Yeniler</option>
        <option value="price-asc">Fiyat: Düşükten Yükseğe</option>
        <option value="price-desc">Fiyat: Yüksekten Düşüğe</option>
      </select>
    </div>
  );
}
