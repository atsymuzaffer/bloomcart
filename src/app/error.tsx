"use client";

import { useEffect } from "react";
import Link from "next/link";
import { WarningCircle, ArrowClockwise, House } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Application runtime error:", error);
  }, [error]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center bg-slate-50/50">
      <div className="h-20 w-20 rounded-3xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-sm mb-6">
        <WarningCircle className="h-10 w-10" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-rose-800 bg-rose-100/70 px-3 py-1 rounded-full mb-3">
        Bir Hata Oluştu
      </span>

      <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
        Beklenmedik Bir Problem Yaşandı
      </h1>

      <p className="max-w-md text-sm text-slate-600 mb-8 leading-relaxed">
        İşleminiz gerçekleştirilirken teknik bir aksaklık meydana geldi. Sayfayı yeniden yüklemeyi deneyebilir veya ana sayfaya dönebilirsiniz.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button
          size="lg"
          onClick={() => reset()}
          className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs gap-2 px-6"
        >
          <ArrowClockwise className="h-4 w-4" />
          Yeniden Dene
        </Button>

        <Button
          asChild
          variant="outline"
          size="lg"
          className="rounded-xl border-slate-200 hover:bg-white text-slate-800 font-semibold text-xs gap-2 px-6"
        >
          <Link href="/">
            <House className="h-4 w-4" />
            Ana Sayfaya Dön
          </Link>
        </Button>
      </div>
    </div>
  );
}
