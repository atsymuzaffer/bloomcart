import { requirePagePermission } from "@/lib/authz";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm, type ProductFormValues } from "@/components/admin/product-form";

export const metadata = { title: "Ürünü Düzenle" };

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requirePagePermission("products.edit");
  const { id } = await params;

  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { images: { orderBy: { order: "asc" } }, variants: true },
    }),
    prisma.category.findMany({ orderBy: { name: "asc" } }),
  ]);

  if (!product) notFound();

  const initialValues: ProductFormValues = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    description: product.description,
    categoryId: product.categoryId,
    compareAtPrice: product.compareAtPrice ? Number(product.compareAtPrice) : null,
    careInstructions: product.careInstructions ?? "",
    occasionTags: product.occasionTags.join(", "),
    flowerTypeTags: product.flowerTypeTags.join(", "),
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    showOnHomepage: product.showOnHomepage,
    homepageOrder: product.homepageOrder,
    images: product.images.map((img) => img.url).join(", "),
    variants: product.variants.map((v) => ({
      id: v.id,
      size: v.size,
      label: v.label ?? "",
      price: Number(v.price),
      stock: v.stock,
      includesVase: v.includesVase,
    })),
  };

  return (
    <div>
      <h1 className="font-heading text-2xl font-semibold">{product.name}</h1>
      <ProductForm
        categories={categories.map((c) => ({ id: c.id, name: c.name }))}
        initialValues={initialValues}
      />
    </div>
  );
}
