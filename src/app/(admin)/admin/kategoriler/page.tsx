import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Kategoriler | Admin" };

export default async function AdminCategoriesPage() {
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Kategoriler</h1>
        <p className="mt-1 text-muted-foreground">{categories.length} kategori</p>
      </div>
      <CategoryManager
        categories={categories.map((c) => ({
          id: c.id,
          name: c.name,
          slug: c.slug,
          parentId: c.parentId,
          order: c.order,
          image: c.image,
          bannerImage: c.bannerImage,
          mobileBannerImage: c.mobileBannerImage,
          showOnHomepage: c.showOnHomepage,
          homepageOrder: c.homepageOrder,
          homepageSize: c.homepageSize as "LARGE" | "MEDIUM" | "SMALL",
          productCount: c._count.products,
        }))}
      />
    </div>
  );
}

