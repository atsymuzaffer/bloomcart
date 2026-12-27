"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Star, ChatTeardropDots, Check, Flower } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { submitProductReview } from "@/lib/actions/review";
import { formatDate } from "@/lib/format";

interface UserReviewItem {
  id: string;
  rating: number;
  comment: string | null;
  isApproved: boolean;
  createdAt: string;
  product: {
    id: string;
    name: string;
    slug: string;
    image: string | null;
  };
}

interface PendingReviewProduct {
  id: string;
  name: string;
  slug: string;
  image: string | null;
  orderNumber: string;
}

export function ReviewManagerClient({
  myReviews,
  unreviewedProducts,
}: {
  myReviews: UserReviewItem[];
  unreviewedProducts: PendingReviewProduct[];
}) {
  const [activeProduct, setActiveProduct] = useState<PendingReviewProduct | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState(false);

  const handleOpenReview = (product: PendingReviewProduct) => {
    setActiveProduct(product);
    setRating(5);
    setComment("");
    setSuccessMsg(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProduct) return;

    setIsSubmitting(true);
    const res = await submitProductReview({
      productId: activeProduct.id,
      rating,
      comment,
    });
    setIsSubmitting(false);

    if (res.success) {
      setSuccessMsg(true);
      setTimeout(() => {
        setActiveProduct(null);
        window.location.reload();
      }, 1500);
    }
  };

  return (
    <div className="space-y-8">
      {/* Değerlendirme Bekleyen Ürünler */}
      {unreviewedProducts.length > 0 && (
        <div className="rounded-3xl bg-emerald-50/70 border border-emerald-200/80 p-6 shadow-2xs">
          <h2 className="font-heading text-lg font-bold text-emerald-950 mb-1 flex items-center gap-2">
            <Star className="h-5 w-5 text-amber-500" weight="fill" />
            Değerlendirme Bekleyen Siparişleriniz
          </h2>
          <p className="text-xs text-emerald-800 mb-4">
            Teslim aldığınız çiçekleri puanlayarak deneyiminizi paylaşın.
          </p>

          <div className="grid gap-3 sm:grid-cols-2">
            {unreviewedProducts.map((item) => (
              <div
                key={`${item.orderNumber}-${item.id}`}
                className="flex items-center justify-between gap-3 bg-white p-3.5 rounded-2xl border border-emerald-200 shadow-2xs"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-14 w-14 rounded-xl overflow-hidden bg-slate-100 shrink-0 border">
                    {item.image ? (
                      <Image src={item.image} alt={item.name} fill className="object-cover" />
                    ) : (
                      <Flower className="h-6 w-6 text-slate-300 m-auto" />
                    )}
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-slate-900 line-clamp-1">{item.name}</h4>
                    <p className="text-[11px] text-muted-foreground font-mono mt-0.5">
                      Sipariş: {item.orderNumber}
                    </p>
                  </div>
                </div>

                <Button
                  size="sm"
                  onClick={() => handleOpenReview(item)}
                  className="rounded-xl text-xs bg-slate-900 hover:bg-emerald-700 text-white font-semibold shrink-0"
                >
                  Puanla
                </Button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Yapılmış Değerlendirmelerim */}
      <div>
        <h2 className="font-heading text-xl font-bold text-slate-900 mb-4">
          Geçmiş Değerlendirmelerim ({myReviews.length})
        </h2>

        {myReviews.length === 0 ? (
          <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center text-muted-foreground p-6">
            <ChatTeardropDots className="h-12 w-12 text-slate-300 mx-auto mb-2" />
            <p className="font-bold text-slate-700 text-sm">Henüz bir değerlendirmeniz yok</p>
            <p className="text-xs text-muted-foreground mt-1">
              Teslim edilen siparişlerinizin ardından ürünleri buradan değerlendirebilirsiniz.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {myReviews.map((rev) => (
              <div
                key={rev.id}
                className="bg-white rounded-3xl border border-slate-200 p-5 shadow-2xs space-y-3"
              >
                <div className="flex items-center gap-3">
                  <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-100 shrink-0 border">
                    {rev.product.image ? (
                      <Image src={rev.product.image} alt={rev.product.name} fill className="object-cover" />
                    ) : (
                      <Flower className="h-5 w-5 text-slate-300 m-auto" />
                    )}
                  </div>
                  <div className="flex-1">
                    <Link
                      href={`/urun/${rev.product.slug}`}
                      className="font-bold text-xs text-slate-900 hover:text-emerald-700 line-clamp-1"
                    >
                      {rev.product.name}
                    </Link>
                    <div className="flex items-center gap-2 mt-0.5">
                      <div className="flex text-amber-400">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star
                            key={i}
                            className="h-3.5 w-3.5"
                            weight={i < rev.rating ? "fill" : "regular"}
                          />
                        ))}
                      </div>
                      <span className="text-[11px] text-muted-foreground">
                        {formatDate(new Date(rev.createdAt))}
                      </span>
                    </div>
                  </div>
                </div>

                {rev.comment && (
                  <p className="text-xs text-slate-700 bg-slate-50 p-3 rounded-xl border border-slate-100 italic">
                    &quot;{rev.comment}&quot;
                  </p>
                )}

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px]">
                  <span className="text-muted-foreground">Durum:</span>
                  {rev.isApproved ? (
                    <span className="font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                      Yayınlandı
                    </span>
                  ) : (
                    <span className="font-semibold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                      Onay Bekliyor
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Değerlendirme Modalı */}
      <Dialog open={!!activeProduct} onOpenChange={(open) => !open && setActiveProduct(null)}>
        <DialogContent className="sm:max-w-md rounded-3xl p-6">
          <DialogHeader>
            <DialogTitle className="font-heading text-lg font-bold">Ürünü Değerlendirin</DialogTitle>
          </DialogHeader>

          {activeProduct && (
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="flex items-center gap-3 p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-white shrink-0 border">
                  {activeProduct.image && (
                    <Image src={activeProduct.image} alt={activeProduct.name} fill className="object-cover" />
                  )}
                </div>
                <p className="font-bold text-xs text-slate-900 line-clamp-2">{activeProduct.name}</p>
              </div>

              {/* Yıldız Puanlama */}
              <div className="text-center space-y-1.5 py-2">
                <label className="text-xs font-bold text-slate-700">Puanınız</label>
                <div className="flex items-center justify-center gap-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className="p-1 hover:scale-110 transition-transform"
                    >
                      <Star
                        className="h-8 w-8 text-amber-400"
                        weight={star <= rating ? "fill" : "regular"}
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* Yorum Alanı */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-700">Yorumunuz (İsteğe bağlı)</label>
                <Textarea
                  rows={3}
                  placeholder="Çiçeklerin tazeliği, teslimat hızı veya paketleme hakkında görüşleriniz..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  className="rounded-xl text-xs"
                />
              </div>

              {successMsg ? (
                <div className="p-3 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold text-center flex items-center justify-center gap-1.5">
                  <Check className="h-4 w-4" /> Değerlendirmeniz kaydedildi!
                </div>
              ) : (
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full h-11 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs"
                >
                  {isSubmitting ? "Kaydediliyor..." : "Değerlendirmeyi Gönder"}
                </Button>
              )}
            </form>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
