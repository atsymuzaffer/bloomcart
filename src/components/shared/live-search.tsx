"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { MagnifyingGlass, X, Sparkle, ArrowRight, Fire } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { formatCurrency } from "@/lib/format";

interface SearchProduct {
  slug: string;
  name: string;
  price: number;
  category: string;
  image: string | null;
}

const POPULAR_SEARCHES = [
  "Kırmızı Gül",
  "Beyaz Orkide",
  "Doğum Günü Buketi",
  "Papatya",
  "Saksı Çiçekleri",
  "Lilyum",
];

export function LiveSearch() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchProduct[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  // Dışarı tıklanınca kapat
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Canlı arama efekti
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      return;
    }

    const timer = setTimeout(async () => {
      setIsLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        if (res.ok) {
          const data = await res.json();
          setResults(data.products || []);
        }
      } catch (err) {
        console.error("Arama hatası:", err);
      } finally {
        setIsLoading(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [query]);

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md">
      {/* Arama Inputu */}
      <div className="relative flex items-center">
        <MagnifyingGlass className="absolute left-3.5 h-4 w-4 text-muted-foreground pointer-events-none" />
        <Input
          type="text"
          placeholder="Çiçek, buket veya kategori ara..."
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          className="h-10 w-full pl-9 pr-9 rounded-full bg-secondary/80 border-border/80 text-xs sm:text-sm placeholder:text-muted-foreground focus-visible:bg-white focus-visible:ring-2 focus-visible:ring-primary/30 transition-all shadow-2xs"
        />
        {query && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setResults([]);
            }}
            className="absolute right-3 text-muted-foreground hover:text-foreground"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {/* Arama Sonuç / Popover Paneli */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border border-border/80 bg-white/95 backdrop-blur-md shadow-2xl p-4 transition-all">
          {query.trim() === "" ? (
            <div>
              <div className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground uppercase tracking-wider mb-2.5">
                <Fire className="h-4 w-4 text-amber-500" />
                <span>Popüler Aramalar</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {POPULAR_SEARCHES.map((tag) => (
                  <button
                    key={tag}
                    type="button"
                    onClick={() => setQuery(tag)}
                    className="px-3 py-1 rounded-full text-xs bg-secondary text-foreground hover:bg-primary/10 hover:text-primary transition-all"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>
          ) : isLoading ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              Aranıyor...
            </div>
          ) : results.length > 0 ? (
            <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                Eşleşen Çiçekler ({results.length})
              </p>
              {results.map((product) => (
                <Link
                  key={product.slug}
                  href={`/urun/${product.slug}`}
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-secondary/70 transition-colors group"
                >
                  <div className="relative h-12 w-12 rounded-lg overflow-hidden bg-secondary shrink-0">
                    {product.image ? (
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    ) : (
                      <div className="h-full w-full flex items-center justify-center text-slate-400">
                        <Sparkle className="h-4 w-4" />
                      </div>
                    )}

                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-semibold text-foreground group-hover:text-primary transition-colors truncate">
                      {product.name}
                    </p>
                    <p className="text-[11px] text-muted-foreground">{product.category}</p>
                  </div>
                  <div className="text-xs font-bold text-primary shrink-0">
                    {formatCurrency(product.price)}
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="py-6 text-center text-xs text-muted-foreground">
              &quot;{query}&quot; ile eşleşen bir çiçek bulunamadı.
            </div>
          )}
        </div>
      )}
    </div>
  );
}
