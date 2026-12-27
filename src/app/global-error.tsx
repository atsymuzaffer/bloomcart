"use client";

import { useEffect } from "react";
import { WarningCircle, ArrowClockwise } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("Global uncaught error:", error);
  }, [error]);

  return (
    <html lang="tr">
      <body className="min-h-screen flex flex-col items-center justify-center p-6 bg-slate-50 text-slate-900 font-sans text-center">
        <div className="h-20 w-20 rounded-3xl bg-rose-50 border border-rose-100 flex items-center justify-center text-rose-600 shadow-sm mb-6">
          <WarningCircle className="h-10 w-10" />
        </div>

        <h1 className="text-2xl sm:text-3xl font-bold mb-3">
          Sistemde Geçici Bir Hata Oluştu
        </h1>

        <p className="max-w-md text-sm text-slate-600 mb-8 leading-relaxed">
          Uygulama çalıştırılırken kritik bir hata meydana geldi. Lütfen sayfayı tazeleyin.
        </p>

        <Button
          size="lg"
          onClick={() => reset()}
          className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs gap-2 px-6"
        >
          <ArrowClockwise className="h-4 w-4" />
          Yeniden Başlat
        </Button>
      </body>
    </html>
  );
}
