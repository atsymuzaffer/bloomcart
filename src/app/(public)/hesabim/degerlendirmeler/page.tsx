import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ReviewManagerClient } from "@/components/account/review-manager-client";
import { Star } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Değerlendirmelerim | Florist Commerce",
};

export default async function UserReviewsPage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris?callbackUrl=/hesabim/degerlendirmeler");
  }

  // 1. Kullanıcının mevcut yorumları
  const reviews = await prisma.review.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        select: {
          id: true,
          name: true,
          slug: true,
          images: { orderBy: { order: "asc" }, take: 1 },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  // 2. Kullanıcının teslim edilmiş siparişlerindeki ürünler (değerlendirme daveti için)
  const deliveredOrders = await prisma.order.findMany({
    where: {
      userId: session.user.id,
      status: "DELIVERED",
    },
    include: {
      items: true,
    },
  });

  const reviewedProductIds = new Set(reviews.map((r) => r.productId));

  const unreviewedProducts: Array<{
    id: string;
    name: string;
    slug: string;
    image: string | null;
    orderNumber: string;
  }> = [];

  // Siparişlerdeki ürünlerin slug ve görsellerini bulmak için
  for (const order of deliveredOrders) {
    for (const item of order.items) {
      if (item.productId && !reviewedProductIds.has(item.productId)) {
        // Ürün görselini çek
        const prod = await prisma.product.findUnique({
          where: { id: item.productId },
          select: { slug: true, images: { take: 1 } },
        });

        if (prod) {
          unreviewedProducts.push({
            id: item.productId,
            name: item.productNameSnapshot,
            slug: prod.slug,
            image: prod.images[0]?.url || null,
            orderNumber: order.orderNumber,
          });
        }
      }
    }
  }

  const formattedReviews = reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    isApproved: r.isApproved,
    createdAt: r.createdAt.toISOString(),
    product: {
      id: r.product.id,
      name: r.product.name,
      slug: r.product.slug,
      image: r.product.images[0]?.url || null,
    },
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <Star className="h-7 w-7 text-amber-500" />
          Değerlendirmelerim & Yorumlarım
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Satın aldığınız ürünler hakkında yaptığınız puanlama ve yorumlar.
        </p>
      </div>

      <ReviewManagerClient
        myReviews={formattedReviews}
        unreviewedProducts={unreviewedProducts}
      />
    </div>
  );
}
