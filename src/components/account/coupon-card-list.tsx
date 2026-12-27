"use client";

import { useState } from "react";
import { Tag, Copy, Check, Calendar, Sparkle, Globe, Folders, Flower } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";

export interface CouponItem {
  id: string;
  code: string;
  title: string;
  description: string;
  type: string;
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  endsAt: string | null;
  scope: "ALL" | "CATEGORY" | "PRODUCT";
  categoryIds: string[];
  productIds: string[];
  isAssignedToUser: boolean;
}

export function CouponCardList({ coupons }: { coupons: CouponItem[] }) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  if (coupons.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-slate-200 bg-white py-16 text-center text-muted-foreground p-6 shadow-2xs">
        <div className="h-14 w-14 rounded-2xl bg-slate-100 flex items-center justify-center mx-auto mb-3 text-slate-400">
          <Tag className="h-7 w-7" />
        </div>
        <h3 className="font-heading text-lg font-bold text-slate-800">Tanımlı Kuponunuz Bulunmuyor</h3>
        <p className="text-xs text-muted-foreground max-w-sm mx-auto mt-1">
          Kampanya dönemlerinde veya özel gün hatırlatıcılarında hesabınıza tanımlanacak indirim kuponları burada listelenecektir.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {coupons.map((coupon) => {
        const isCopied = copiedCode === coupon.code;
        return (
          <div
            key={coupon.id}
            className="relative overflow-hidden rounded-3xl bg-white border border-slate-200/80 p-5 shadow-2xs hover:border-emerald-300 hover:shadow-md transition-all flex flex-col justify-between"
          >
            <div>
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="h-12 w-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0 border border-emerald-100 font-extrabold text-sm font-mono">
                    {coupon.type === "PERCENT" ? `%${coupon.value}` : `${coupon.value}₺`}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      <span>{coupon.title || (coupon.type === "PERCENT" ? `%${coupon.value} İndirim Kuponu` : `${coupon.value} TL İndirim Kuponu`)}</span>
                    </h3>
                    <div className="flex flex-wrap items-center gap-2 mt-1">
                      {coupon.minOrderAmount ? (
                        <span className="text-[11px] text-slate-500 font-medium">
                          Min: {formatCurrency(coupon.minOrderAmount)}
                        </span>
                      ) : (
                        <span className="text-[11px] text-emerald-700 font-medium">
                          Alt limitsiz
                        </span>
                      )}

                      {coupon.maxDiscount && (
                        <span className="text-[10px] text-slate-400">
                          (Maks: {formatCurrency(coupon.maxDiscount)})
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {coupon.isAssignedToUser && (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                    <Sparkle className="h-3 w-3" /> Size Özel
                  </span>
                )}
              </div>

              {/* Kapsam Bilgisi */}
              <div className="mt-3 flex items-center gap-1.5 text-[11px] text-slate-500">
                {coupon.scope === "ALL" ? (
                  <span className="inline-flex items-center gap-1 text-slate-600 bg-slate-100 px-2 py-0.5 rounded-md">
                    <Globe className="h-3 w-3" /> Tüm Çiçeklerde Geçerli
                  </span>
                ) : coupon.scope === "CATEGORY" ? (
                  <span className="inline-flex items-center gap-1 text-blue-700 bg-blue-50 px-2 py-0.5 rounded-md font-medium border border-blue-200">
                    <Folders className="h-3 w-3" /> Seçili Kategorilerde Geçerli
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-purple-700 bg-purple-50 px-2 py-0.5 rounded-md font-medium border border-purple-200">
                    <Flower className="h-3 w-3" /> Seçili Özel Ürünlerde Geçerli
                  </span>
                )}
              </div>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono">
                <span className="font-bold text-xs text-slate-900 bg-slate-100 px-2.5 py-1 rounded-lg border border-slate-200 tracking-wider">
                  {coupon.code}
                </span>
              </div>

              <Button
                size="sm"
                variant="outline"
                onClick={() => handleCopy(coupon.code)}
                className="h-8 text-xs rounded-xl border-slate-200 hover:bg-emerald-50 hover:text-emerald-800 gap-1.5 px-3 font-semibold cursor-pointer"
              >
                {isCopied ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-600" />
                    <span className="text-emerald-700">Kopyalandı</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5 text-slate-500" />
                    <span>Kodu Kopyala</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
