import Link from "next/link";
import { ProductCard, type ProductCardData } from "@/components/shared/product-card";
import { CaretRight } from "@phosphor-icons/react/ssr";

export function ProductShelf({
  title,
  subtitle,
  viewAllUrl = "/kategori/tum-cicekler",
  products = [],
}: {
  title: string;
  subtitle?: string;
  viewAllUrl?: string;
  products: ProductCardData[];
  small?: boolean;
}) {
  if (!products || products.length === 0) return null;

  return (
    <section className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Başlık Alanı */}
      <div className="mb-6 flex items-end justify-between border-b border-slate-100 pb-4">
        <div>
          <h2 className="font-heading text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
            {title}
          </h2>
          {subtitle && <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>}
        </div>
        <Link
          href={viewAllUrl}
          className="group flex items-center gap-1 text-xs font-bold text-emerald-700 hover:text-emerald-800 transition-colors"
        >
          <span>Tümünü Gör</span>
          <CaretRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
        </Link>
      </div>

      {/* Ürün Izgarası (Kategori sayfasıyla birebir aynı 4'lü grid) */}
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 sm:gap-6">
        {products.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>
    </section>
  );
}
