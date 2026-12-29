"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MagnifyingGlass, X } from "@phosphor-icons/react/ssr";
import { formatCurrency } from "@/lib/format";
import type { SearchResult } from "@/app/api/search/route";

export function LiveSearch() {
  const router = useRouter();
  const inputId = useId();
  const wrapper = useRef<HTMLFormElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [found, setFound] = useState<{ query: string; products: SearchResult[] } | null>(null);
  const term = query.trim();

  useEffect(() => {
    if (term.length < 2) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(term)}`, { signal: controller.signal });
        if (response.ok) setFound({ query: term, products: (await response.json()).products });
      } catch {
        // Yeni harf yazıldı ya da bağlantı yok; Enter ile arama sayfası yine açılır
      }
    }, 200);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [term]);

  const close = () => setOpen(false);
  const showPanel = open && term.length >= 2 && found?.query === term;

  return (
    <form
      ref={wrapper}
      role="search"
      className="relative w-full"
      onSubmit={(event) => {
        event.preventDefault();
        if (!term) return;
        close();
        router.push(`/arama?q=${encodeURIComponent(term)}`);
      }}
      onBlur={(event) => !wrapper.current?.contains(event.relatedTarget) && close()}
      onKeyDown={(event) => event.key === "Escape" && close()}
    >
      <label htmlFor={inputId} className="sr-only">Çiçek ara</label>
      <MagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
      <input
        id={inputId}
        type="search"
        autoComplete="off"
        placeholder="Çiçek ya da özel gün ara"
        value={query}
        onFocus={() => setOpen(true)}
        onChange={(event) => { setQuery(event.target.value); setOpen(true); }}
        className="h-11 w-full rounded-full border border-transparent bg-secondary pl-12 pr-11 text-base outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-white [&::-webkit-search-cancel-button]:hidden"
      />
      {query && (
        <button type="button" aria-label="Aramayı temizle" onClick={() => setQuery("")} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full hover:bg-muted">
          <X className="size-4" />
        </button>
      )}
      {showPanel && (
        <div className="absolute inset-x-0 top-full z-50 mt-2 rounded-xl border border-border bg-white p-2 shadow-xl">
          {found.products.length === 0 ? (
            <p className="px-3 py-4 text-muted-foreground">“{term}” için ürün bulamadık.</p>
          ) : (
            <>
              {found.products.map((product) => (
                <Link key={product.slug} href={`/urun/${product.slug}`} onClick={close} className="flex items-center gap-3 rounded-lg p-2 hover:bg-secondary">
                  <span className="relative h-14 w-11 shrink-0 overflow-hidden rounded-md bg-muted">
                    {product.image && <Image src={product.image} alt="" fill sizes="44px" className="object-cover" />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-medium">{product.name}</span>
                    <span className="text-sm text-muted-foreground">{formatCurrency(product.price)}</span>
                  </span>
                </Link>
              ))}
              <button type="submit" className="w-full rounded-lg px-3 py-2.5 text-left text-sm font-semibold text-primary hover:bg-secondary">
                Tüm sonuçları göster
              </button>
            </>
          )}
        </div>
      )}
    </form>
  );
}
