import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkle } from "@phosphor-icons/react/ssr";

interface HomepageCategory {
  id: string;
  name: string;
  slug: string;
  bannerImage?: string | null;
  image?: string | null;
  homepageSize?: string | null;
}

export function CategoryBannerGrid({ categories }: { categories: HomepageCategory[] }) {
  const visibleCats = categories?.filter((c) => (c.bannerImage || c.image) && c.slug !== "gonderim-amaci") || [];
  if (visibleCats.length === 0) return null;

  const largeCats = visibleCats.filter((c) => c.homepageSize === "LARGE");
  const mediumCats = visibleCats.filter((c) => c.homepageSize !== "LARGE");

  return (
    <section className="w-full mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">

      {/* Büyük bannerlar (2 Kolon) */}
      {largeCats.length > 0 && (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {largeCats.slice(0, 2).map((cat, index) => (
            <CategoryBannerCard
              key={cat.id}
              cat={cat}
              aspectRatio={2.2}
              sizes="(min-width: 768px) 50vw, 100vw"
              priority={index === 0}
              isLarge={true}
            />
          ))}
        </div>
      )}

      {/* Standart bannerlar (3 Kolon) */}
      {mediumCats.length > 0 && (
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {mediumCats.slice(0, 6).map((cat) => (
            <CategoryBannerCard
              key={cat.id}
              cat={cat}
              aspectRatio={1.8}
              sizes="(min-width: 768px) 33vw, 100vw"
              priority={false}
              isLarge={false}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function CategoryBannerCard({
  cat,
  aspectRatio,
  sizes,
  priority,
  isLarge,
}: {
  cat: HomepageCategory;
  aspectRatio: number;
  sizes: string;
  priority: boolean;
  isLarge: boolean;
}) {
  const imgSrc = cat.bannerImage || cat.image!;
  const pbPercent = (1 / aspectRatio) * 100;

  return (
    <Link
      href={`/kategori/${cat.slug}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white p-2.5 shadow-[0_4px_20px_-2px_rgba(0,0,0,0.07),0_2px_6px_-1px_rgba(0,0,0,0.04)] ring-1 ring-slate-900/5 hover:shadow-[0_20px_35px_-10px_rgba(5,150,105,0.22)] hover:border-emerald-500 hover:ring-emerald-400/30 transition-all duration-300 hover:-translate-y-1.5 block"
    >
      {/* İç Çerçeveli Fotoğraf Alanı */}
      <div 
        className="relative w-full overflow-hidden rounded-xl bg-slate-100 border border-slate-200/70 shadow-inner" 
        style={{ paddingBottom: `${pbPercent}%` }}
      >
        <Image
          src={imgSrc}
          alt={cat.name}
          fill
          sizes={sizes}
          priority={priority}
          className="object-cover transition-transform duration-700 ease-out group-hover:scale-108"
          unoptimized
        />
        {/* Zarif hafif parıltı kaplaması */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-black/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none" />
      </div>

      {/* Alt Bilgi Şeridi (Sade, Doğal ve Şık) */}
      <div className="flex items-center justify-between px-2 py-2.5 sm:py-3">
        <h3 className={`font-heading ${isLarge ? "text-base sm:text-lg" : "text-sm sm:text-base"} font-bold text-slate-900 group-hover:text-emerald-800 transition-colors truncate min-w-0 pr-2`}>
          {cat.name}
        </h3>

        <div className="h-8 w-8 rounded-full bg-slate-100 group-hover:bg-emerald-700 text-slate-500 group-hover:text-white flex items-center justify-center shadow-2xs transition-all duration-300 group-hover:scale-108 shrink-0">
          <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" weight="bold" />
        </div>
      </div>
    </Link>
  );
}
