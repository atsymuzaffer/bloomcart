import type { Metadata } from "next";
import Link from "next/link";
import { AccountShell } from "@/components/account/account-shell";
import { ReviewForm } from "@/components/account/review-form";
import { EmptyState } from "@/components/shared/empty-state";
import { Rating } from "@/components/shared/rating";
import { requireCustomer } from "@/lib/customer";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Değerlendirmelerim", robots: { index: false } };

export default async function ReviewsPage() {
  const { id: userId } = await requireCustomer("/hesabim/degerlendirmeler");
  const [reviews, waiting] = await Promise.all([
    prisma.review.findMany({ where: { userId }, include: { product: true }, orderBy: { createdAt: "desc" } }),
    prisma.product.findMany({
      where: { orderItems: { some: { order: { userId, status: "DELIVERED" } } }, reviews: { none: { userId } } },
      include: { images: { orderBy: { order: "asc" }, take: 1 } },
    }),
  ]);
  return (
    <AccountShell title="Değerlendirmelerim" text="Yorumunuz kontrol edildikten sonra adınızın baş harfleriyle yayınlanır.">
      {waiting.length + reviews.length === 0 && <EmptyState title="Değerlendirecek çiçek yok" text="Siparişiniz teslim edildiğinde buradan puan verebilirsiniz." href="/hesabim/siparislerim" action="Siparişlerime git" />}
      <div className="space-y-4">
        {waiting.map((product) => <ReviewForm key={product.id} product={{ id: product.id, name: product.name, image: product.images[0]?.url ?? null }} />)}
      </div>
      {reviews.length > 0 && (
        <section className="mt-10">
          <h2 className="font-heading text-2xl font-semibold">Yazdıklarınız</h2>
          <ul className="mt-4 divide-y divide-border border-y border-border">
            {reviews.map((review) => (
              <li key={review.id} className="py-5">
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
                  <Link href={`/urun/${review.product.slug}`} className="text-lg font-semibold underline-offset-4 hover:underline">{review.product.name}</Link>
                  <Rating value={review.rating} />
                </div>
                {review.comment && <p className="mt-1">{review.comment}</p>}
                <p className="mt-1 text-sm text-muted-foreground">{formatDate(review.createdAt)}, {review.isApproved ? "yayında" : "onay bekliyor"}</p>
              </li>
            ))}
          </ul>
        </section>
      )}
    </AccountShell>
  );
}
