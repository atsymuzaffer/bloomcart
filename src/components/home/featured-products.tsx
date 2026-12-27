import { ProductCard, type ProductCardData } from "@/components/shared/product-card";

export function FeaturedProducts({ products }: { products: ProductCardData[] }) {
  if (products.length === 0) return null;

  return (
    <section className="bg-secondary/30 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h2 className="font-heading text-2xl font-semibold sm:text-3xl">
            Çok Satanlar
          </h2>
          <p className="mt-1 text-muted-foreground">
            En sevilen buketlerimiz ve saksı çiçeklerimiz.
          </p>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {products.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      </div>
    </section>
  );
}
