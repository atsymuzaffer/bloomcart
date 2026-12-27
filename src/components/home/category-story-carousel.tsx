"use client";

import { useRef, useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { CaretLeft, CaretRight, Flower } from "@phosphor-icons/react/ssr";

export interface CategoryStoryItem {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
}

export function CategoryStoryCarousel({ categories = [] }: { categories: CategoryStoryItem[] }) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (scrollRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  };

  useEffect(() => {
    checkScroll();
    window.addEventListener("resize", checkScroll);
    return () => window.removeEventListener("resize", checkScroll);
  }, [categories]);

  const scroll = (direction: "left" | "right") => {
    if (scrollRef.current) {
      const distance = direction === "left" ? -320 : 320;
      scrollRef.current.scrollBy({ left: distance, behavior: "smooth" });
      setTimeout(checkScroll, 350);
    }
  };

  if (!categories || categories.length === 0) return null;

  return (
    <section className="border-b border-slate-100 bg-white py-3.5 sm:py-4">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative">
        {/* Sol Kaydırma Butonu */}
        {canScrollLeft && (
          <button
            type="button"
            onClick={() => scroll("left")}
            aria-label="Geri Kaydır"
            className="absolute left-0 top-1/2 -translate-y-1/2 z-20 flex h-10 w-8 items-center justify-center rounded-lg bg-white/95 border border-slate-200 text-slate-700 shadow-md transition-all hover:bg-slate-50 hover:text-emerald-700 active:scale-95 hidden md:flex"
          >
            <CaretLeft className="h-4 w-4" weight="bold" />
          </button>
        )}

        {/* Sağ Kaydırma Butonu */}
        {canScrollRight && (
          <button
            type="button"
            onClick={() => scroll("right")}
            aria-label="İleri Kaydır"
            className="absolute right-0 top-1/2 -translate-y-1/2 z-20 flex h-10 w-8 items-center justify-center rounded-lg bg-white/95 border border-slate-200 text-slate-700 shadow-md transition-all hover:bg-slate-50 hover:text-emerald-700 active:scale-95 hidden md:flex"
          >
            <CaretRight className="h-4 w-4" weight="bold" />
          </button>
        )}

        {/* Yatay Kaydırılabilir Kutular */}
        <div
          ref={scrollRef}
          onScroll={checkScroll}
          className="flex items-center justify-start gap-3.5 sm:gap-5 overflow-x-auto scrollbar-none scroll-smooth px-2 py-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {categories.map((cat) => (
            <Link
              key={cat.id || cat.slug}
              href={`/kategori/${cat.slug}`}
              className="group flex flex-col items-center shrink-0 text-center transition-all duration-200"
            >
              <div 
                className="relative overflow-hidden rounded-xl p-0.5 border border-transparent bg-slate-50 transition-all duration-300 group-hover:border-emerald-200 group-hover:shadow-sm group-hover:bg-emerald-50 group-hover:-translate-y-1 shrink-0"
                style={{ width: "90px", height: "90px", minWidth: "90px", minHeight: "90px" }}
              >
                <div className="relative h-full w-full overflow-hidden rounded-lg bg-white">
                  {cat.image ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      sizes="96px"
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-emerald-200 bg-emerald-50/30">
                      <Flower className="h-8 w-8 text-emerald-600" />
                    </div>
                  )}
                </div>
              </div>
              <span className="mt-2 text-[12px] sm:text-sm leading-tight font-medium text-slate-800 transition-colors group-hover:text-emerald-700 line-clamp-2 max-w-[80px] sm:max-w-[96px]">
                {cat.name}
              </span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
