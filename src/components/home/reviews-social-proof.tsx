"use client";

import { Star, CheckCircle } from "@phosphor-icons/react/ssr";

export interface ReviewItemData {
  id: string;
  userName: string;
  rating: number;
  comment: string | null;
  productName?: string;
  createdAt: string;
}

export function ReviewsSocialProof({ reviews = [] }: { reviews?: ReviewItemData[] }) {
  // Gerçek onaylanmış yorum yoksa yapay / fake içerik basma (Empty Section Kuralı)
  if (!reviews || reviews.length === 0) {
    return null;
  }

  return (
    <section className="py-12 bg-white border-t border-slate-100">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        
        {/* Başlık */}
        <div className="text-center max-w-2xl mx-auto mb-10">
          <div className="flex items-center justify-center gap-1 text-amber-500 mb-2">
            {[...Array(5)].map((_, i) => (
              <Star key={i} className="h-4 w-4 fill-amber-400" />
            ))}
            <span className="text-slate-900 font-bold text-xs ml-1.5">Doğrulanmış Müşteri Değerlendirmeleri</span>
          </div>
          <h2 className="font-heading text-xl sm:text-2xl font-bold text-slate-900">
            Müşterilerimizin Yorumları
          </h2>
        </div>

        {/* Yorum Kartları */}
        <div className="grid md:grid-cols-3 gap-5">
          {reviews.slice(0, 3).map((review) => (
            <div
              key={review.id}
              className="rounded-2xl border border-slate-200 bg-slate-50/50 p-5 flex flex-col justify-between shadow-2xs"
            >
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {[...Array(review.rating)].map((_, j) => (
                      <Star key={j} className="h-3.5 w-3.5 fill-amber-400" />
                    ))}
                  </div>
                  <span className="text-[10px] text-slate-400">{review.createdAt}</span>
                </div>
                {review.comment && (
                  <p className="text-xs text-slate-700 leading-relaxed">
                    &quot;{review.comment}&quot;
                  </p>
                )}
              </div>

              <div className="pt-3 mt-3 border-t border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-bold text-slate-900">{review.userName}</span>
                  <CheckCircle className="h-3.5 w-3.5 text-emerald-700 fill-emerald-700" />
                </div>
                {review.productName && (
                  <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                    {review.productName}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}

