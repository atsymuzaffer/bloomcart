import Link from "next/link";
import { ActionButton } from "@/components/admin/action-button";
import { PageHeader } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { Rating } from "@/components/shared/rating";
import { deleteReview, setReviewApproval } from "@/lib/actions/admin/reviews";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Yorumlar" };

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ sayfa?: string }> }) {
  const user = await requirePagePermission("reviews.view");
  const canModerate = hasPermission(user, "reviews.moderate");
  const page = parsePage((await searchParams).sayfa);
  const [reviews, total] = await Promise.all([
    prisma.review.findMany({ include: { product: true, user: true }, orderBy: [{ isApproved: "asc" }, { createdAt: "desc" }], take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.review.count(),
  ]);
  return (
    <>
      <PageHeader title="Yorumlar" text="Yalnızca ürünü teslim alan üyeler yazabilir. Onayladıklarınız sitede görünür ve puana katılır." />
      {reviews.length === 0 ? <p className="rounded-xl border border-border bg-white py-12 text-center text-muted-foreground">Henüz yorum yok.</p> : (
        <ul className="space-y-4">
          {reviews.map((review) => (
            <li key={review.id} className={`rounded-xl border bg-white p-5 ${review.isApproved ? "border-border" : "border-primary"}`}>
              <div className="flex flex-wrap items-center gap-x-4"><Link href={`/urun/${review.product.slug}`} target="_blank" className="text-lg font-semibold underline-offset-4 hover:underline">{review.product.name}</Link><Rating value={review.rating} /></div>
              {review.comment && <p className="mt-2">{review.comment}</p>}
              <p className="mt-1 text-sm text-muted-foreground">{review.user.name ?? review.user.email}, {formatDate(review.createdAt)}, {review.isApproved ? "yayında" : "onay bekliyor"}</p>
              {canModerate && (
                <div className="mt-3 flex gap-2">
                  <ActionButton variant={review.isApproved ? "outline" : "default"} action={setReviewApproval.bind(null, review.id, !review.isApproved)}>{review.isApproved ? "Yayından kaldır" : "Yayınla"}</ActionButton>
                  <ActionButton variant="ghost" confirmText="Yorum kalıcı olarak silinsin mi?" action={deleteReview.bind(null, review.id)}>Sil</ActionButton>
                </div>
              )}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={total} params={{}} />
    </>
  );
}
