"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { CaretDown, CaretRight, Sparkle, Tag } from "@phosphor-icons/react/ssr";
import { AnimatedList, AnimatedSparkles } from "@/components/ui/animated-icons";
import { Button } from "@/components/ui/button";
import type { NavCategory } from "./site-header";
import { cn } from "@/lib/utils";

export function MegaMenu({ categories = [] }: { categories: NavCategory[] }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategoryIndex, setActiveCategoryIndex] = useState<number>(0);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Filter out standalone "gonderim-amaci" wrapper if present, keep flower & gourmet categories
  const flowerCategories = categories.filter((c) => c.slug !== "gonderim-amaci");
  const activeCategory = flowerCategories[activeCategoryIndex] || flowerCategories[0];

  return (
    <div
      className="static flex items-center h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <button
        onClick={() => setIsOpen((prev) => !prev)}
        className={cn(
          "al-icon-wrapper group flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs lg:text-[13px] font-bold text-slate-800 transition-all whitespace-nowrap cursor-pointer",
          isOpen ? "bg-slate-200/90 text-emerald-900 shadow-2xs" : "hover:bg-slate-200/70 hover:text-emerald-800"
        )}
      >
        <AnimatedList size={16} className="text-emerald-700 group-hover:text-emerald-900 group-hover:scale-110 transition-transform" />
        <span>Kategoriler</span>
        <CaretDown className={cn("h-3 w-3 text-slate-500 transition-transform duration-200", isOpen ? "rotate-180 text-emerald-700" : "")} />
      </button>

      {isOpen && (
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="absolute top-full left-0 right-0 w-full bg-white shadow-2xl border-b border-slate-200 z-50 animate-in fade-in-50 duration-150"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-6 flex gap-8 h-auto min-h-[380px] max-h-[calc(100vh-130px)] overflow-y-auto">
            {/* Sol Panel: Ana Kategoriler Listesi */}
            <div className="w-64 shrink-0 border-r border-slate-100 pr-3 h-auto">
              <Link
                href="/indirimdekiler"
                onClick={() => setIsOpen(false)}
                className="group px-3 py-2 flex items-center justify-between font-bold text-xs sm:text-[13px] text-rose-700 bg-rose-50/80 hover:bg-rose-100/90 rounded-xl transition-all mb-1.5 border border-rose-200/60"
              >
                <span className="flex items-center gap-2">
                  <Tag className="h-4 w-4 text-rose-600" weight="fill" />
                  <span>İndirimdekiler</span>
                </span>
                <span className="text-[10px] bg-rose-600 text-white font-bold px-1.5 py-0.5 rounded-md shadow-2xs">Fırsat</span>
              </Link>

              <Link
                href="/kategori/tum-cicekler"
                onClick={() => setIsOpen(false)}
                className="group px-3 py-2 flex items-center justify-between font-bold text-xs sm:text-[13px] text-emerald-700 hover:bg-emerald-50 rounded-xl transition-all"
              >
                <span className="flex items-center gap-2">
                  <AnimatedSparkles size={15} className="text-emerald-600" />
                  <span>Tüm Ürünleri Gör</span>
                </span>
                <CaretRight className="h-3.5 w-3.5 text-emerald-600 group-hover:translate-x-1 transition-transform" />
              </Link>

              <div className="h-px bg-slate-200/80 my-2" />

              <div className="flex flex-col space-y-1">
                {flowerCategories.map((category, idx) => (
                  <Link
                    key={category.slug}
                    href={`/kategori/${category.slug}`}
                    onMouseEnter={() => setActiveCategoryIndex(idx)}
                    onClick={() => setIsOpen(false)}
                    className={cn(
                      "group px-3 py-2 flex items-center justify-between text-xs sm:text-[13px] transition-all rounded-xl",
                      activeCategoryIndex === idx
                        ? "bg-emerald-50/90 text-emerald-900 font-bold border-l-4 border-emerald-600 pl-2.5 shadow-2xs translate-x-0.5"
                        : "text-slate-700 hover:bg-slate-100/90 hover:text-slate-950 font-medium"
                    )}
                  >
                    <span className="truncate group-hover:translate-x-0.5 transition-transform">{category.name}</span>
                    {category.children && category.children.length > 0 && (
                      <CaretRight
                        className={cn(
                          "h-3.5 w-3.5 shrink-0 ml-1.5 transition-all",
                          activeCategoryIndex === idx ? "text-emerald-600 translate-x-0.5" : "text-slate-400 group-hover:text-slate-600"
                        )}
                      />
                    )}
                  </Link>
                ))}
              </div>
            </div>

            {/* Sağ Panel: Tam Genişlikte Alt Kategoriler Alanı */}
            <div className="flex-1 pl-4 h-auto">
              {activeCategory ? (
                <div>
                  {/* Başlık ve Tümünü Gör Linki */}
                  <div className="flex items-center justify-between pb-3 mb-4 border-b border-slate-100">
                    <Link
                      href={`/kategori/${activeCategory.slug}`}
                      onClick={() => setIsOpen(false)}
                      className="group flex items-center gap-2 font-bold text-sm sm:text-base text-slate-900 hover:text-emerald-700 transition-colors"
                    >
                      <span>Tüm {activeCategory.name} Ürünlerini Gör</span>
                      <CaretRight className="h-4 w-4 text-emerald-600 group-hover:translate-x-1 transition-transform" />
                    </Link>

                    {activeCategory.children && activeCategory.children.length > 0 && (
                      <span className="text-xs text-slate-400 font-normal">
                        ({activeCategory.children.length} alt kategori)
                      </span>
                    )}
                  </div>

                  {/* Alt Kategori Bağlantıları — Geniş Çok Kolonlu Izgara */}
                  {activeCategory.children && activeCategory.children.length > 0 ? (
                    <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-6 gap-y-2">
                      {activeCategory.children.map((sub) => (
                        <Link
                          key={sub.slug}
                          href={`/kategori/${sub.slug}`}
                          onClick={() => setIsOpen(false)}
                          className="group/sub flex items-center gap-2 px-2.5 py-1.5 rounded-lg hover:bg-slate-50 text-xs sm:text-[13px] text-slate-600 hover:text-emerald-800 font-medium transition-all"
                        >
                          <span className="h-1.5 w-1.5 rounded-full bg-slate-300 group-hover/sub:bg-emerald-600 group-hover/sub:scale-125 transition-all shrink-0" />
                          <span className="truncate group-hover/sub:translate-x-0.5 transition-transform">{sub.name}</span>
                        </Link>
                      ))}
                    </div>
                  ) : (
                    <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                      <Sparkle className="h-8 w-8 mb-2 text-slate-300" />
                      <p className="text-xs sm:text-sm font-medium">Bu ana kategorideki tüm ürünler tek listede sunulmaktadır.</p>
                      <Button asChild size="sm" variant="outline" className="mt-4 rounded-xl text-xs">
                        <Link href={`/kategori/${activeCategory.slug}`} onClick={() => setIsOpen(false)}>
                          Ürünleri İncele
                        </Link>
                      </Button>
                    </div>
                  )}
                </div>
              ) : null}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function TopCategoryMenu({
  category,
  label,
  href,
}: {
  category: NavCategory;
  label?: string;
  href?: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  const displayHref = href || `/kategori/${category.slug}`;
  const displayLabel = label || category.name;

  return (
    <div
      className="relative shrink-0 flex items-center h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href={displayHref}
        onClick={() => setIsOpen(false)}
        className={cn(
          "relative px-2 py-1 xl:px-2.5 rounded-lg text-xs font-semibold hover:text-emerald-800 hover:bg-slate-100/90 transition-all flex items-center gap-0.5 xl:gap-1 whitespace-nowrap",
          isOpen ? "bg-white text-emerald-800 shadow-2xs font-bold" : "text-slate-700"
        )}
      >
        <span>{displayLabel}</span>
        {category.children && category.children.length > 0 && (
          <CaretDown className="h-2.5 w-2.5 text-slate-400" />
        )}
      </Link>

      {isOpen && category.children && category.children.length > 0 && (
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="absolute top-full left-0 pt-1.5 z-50"
        >
          <div 
            className="w-64 max-h-[380px] overflow-y-auto scrollbar-none rounded-2xl bg-white shadow-xl border border-slate-100 py-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <Link
              href={displayHref}
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 flex items-center justify-between text-xs font-bold text-emerald-700 hover:bg-emerald-50/60 transition-colors border-b border-slate-100 mb-1"
            >
              <span>Tüm {displayLabel}</span>
              <CaretRight className="h-3 w-3" />
            </Link>

            {category.children.map((sub) => (
              <Link
                key={sub.slug}
                href={`/kategori/${sub.slug}`}
                onClick={() => setIsOpen(false)}
                className="group/item px-4 py-2 flex items-center justify-between text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-800 transition-colors"
              >
                <span className="group-hover/item:translate-x-0.5 transition-transform">{sub.name}</span>
                <CaretRight className="h-3 w-3 text-slate-300 group-hover/item:text-emerald-600 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export function OccasionsDropdownMenu({
  occasions = [],
}: {
  occasions?: { name: string; slug: string }[];
}) {
  const [isOpen, setIsOpen] = useState(false);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
    setIsOpen(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setIsOpen(false);
    }, 180);
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  if (occasions.length === 0) return null;

  return (
    <div
      className="relative shrink-0 flex items-center h-full"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <Link
        href="/kategori/gonderim-amaci"
        onClick={() => setIsOpen(false)}
        className={cn(
          "relative px-2 py-1 xl:px-2.5 rounded-lg text-xs font-semibold hover:text-emerald-800 hover:bg-slate-100/90 transition-all flex items-center gap-0.5 xl:gap-1 whitespace-nowrap",
          isOpen ? "bg-white text-emerald-800 shadow-2xs font-bold" : "text-slate-700"
        )}
      >
        <span>Gönderim Amacı</span>
        <CaretDown className="h-2.5 w-2.5 text-slate-400" />
      </Link>

      {isOpen && (
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          className="absolute top-full left-0 pt-1.5 z-50"
        >
          <div 
            className="w-64 max-h-[420px] overflow-y-auto scrollbar-none rounded-2xl bg-white shadow-xl border border-slate-100 py-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            <Link
              href="/kategori/gonderim-amaci"
              onClick={() => setIsOpen(false)}
              className="px-4 py-2 flex items-center justify-between text-xs font-bold text-emerald-700 hover:bg-emerald-50/60 transition-colors border-b border-slate-100 mb-1"
            >
              <span>Tüm Gönderim Amaçları</span>
              <CaretRight className="h-3 w-3" />
            </Link>

            {occasions.map((occ) => (
              <Link
                key={occ.slug}
                href={`/kategori/${occ.slug}`}
                onClick={() => setIsOpen(false)}
                className="group/occ px-4 py-2 flex items-center justify-between text-xs font-medium text-slate-700 hover:bg-slate-50 hover:text-emerald-800 transition-colors"
              >
                <span className="group-hover/occ:translate-x-0.5 transition-transform">{occ.name}</span>
                <CaretRight className="h-3 w-3 text-slate-300 group-hover/occ:text-emerald-600 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
