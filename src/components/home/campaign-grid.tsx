import Link from "next/link";
import Image from "next/image";

export interface CampaignBannerItem {
  id: string;
  title: string;
  subtitle?: string | null;
  desktopImage: string;
  buttonText?: string | null;
  buttonUrl?: string | null;
  order?: number;
}

export function CampaignGrid({ banners = [] }: { banners: CampaignBannerItem[] }) {
  if (!banners || banners.length === 0) return null;

  const row1Banners = banners.slice(0, 2);
  const row2Banners = banners.slice(2, 5);

  return (
    <section className="w-full mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
      {/* 1. Satır: 2 Büyük Kampanya Banner'ı */}
      {row1Banners.length > 0 && (
        <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          {row1Banners.map((banner, index) => (
            <Link
              key={banner.id}
              href={banner.buttonUrl || "/kategori/tum-cicekler"}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 transition-all duration-300 hover:shadow-md hover:border-emerald-300 block"
            >
              <div className="relative w-full overflow-hidden aspect-[2.4/1]">
                <Image
                  src={banner.desktopImage}
                  alt={banner.title || "Kampanya Bannerı"}
                  fill
                  sizes="(min-width: 768px) 50vw, 100vw"
                  priority={index === 0}
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  unoptimized
                />
              </div>
            </Link>
          ))}
        </div>
      )}

      {/* 2. Satır: 3 Küçük Kampanya Banner'ı */}
      {row2Banners.length > 0 && (
        <div className="w-full grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {row2Banners.map((banner) => (
            <Link
              key={banner.id}
              href={banner.buttonUrl || "/kategori/tum-cicekler"}
              className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-slate-50 transition-all duration-300 hover:shadow-md hover:border-emerald-300 block"
            >
              <div className="relative w-full overflow-hidden aspect-[1.9/1]">
                <Image
                  src={banner.desktopImage}
                  alt={banner.title || "Kampanya Bannerı"}
                  fill
                  sizes="(min-width: 768px) 33vw, 100vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  unoptimized
                />
              </div>
            </Link>
          ))}
        </div>
      )}
    </section>
  );
}
