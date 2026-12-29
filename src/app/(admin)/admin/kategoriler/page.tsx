import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { CategoryManager } from "@/components/admin/category-manager";

export const metadata = { title: "Kategoriler" };

export default async function AdminCategoriesPage() {
  await requirePagePermission("categories.view");
  const categories = await prisma.category.findMany({
    orderBy: [{ order: "asc" }, { name: "asc" }],
    include: { _count: { select: { products: true } } },
  });

  return (
    <div>
      <PageHeader title="Kategoriler" text="Ürünlerin gruplandığı sayfalar." />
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

