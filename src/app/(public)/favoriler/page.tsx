import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { FavoritesClient } from "./favorites-client";
import { getProductsBySlugs } from "@/lib/data/catalog";

export const metadata = {
  title: "Favorilerim | Florist Commerce",
};

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/giris?callbackUrl=/favoriler");
  }

  async function fetchProducts(slugs: string[]) {
    "use server";
    const rawProducts = await getProductsBySlugs(slugs);
    return rawProducts.map((p) => ({
      id: p.id,
      slug: p.slug,
      name: p.name,
      images: p.images.map((img) => ({ url: img.url })),
      variants: p.variants.map((v) => ({
        id: v.id,
        price: Number(v.price),
        size: v.size,
        label: v.label,
      })),
    }));
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Favorilerim</h1>
      <FavoritesClient fetchProductsBySlugsAction={fetchProducts} />
    </div>
  );
}
