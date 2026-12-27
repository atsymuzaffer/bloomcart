import Link from "next/link";
import { Flower, House, ShoppingBag, ArrowRight } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4 py-16 text-center bg-slate-50/50">
      <div className="h-20 w-20 rounded-3xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 shadow-sm mb-6">
        <Flower className="h-10 w-10 animate-pulse" />
      </div>

      <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-100/70 px-3 py-1 rounded-full mb-3">
        404 - Sayfa Bulunamadı
      </span>

      <h1 className="font-heading text-3xl sm:text-4xl font-bold text-slate-900 mb-3">
        Aradığınız Çiçeğe Ulaşamadık
      </h1>

      <p className="max-w-md text-sm text-slate-600 mb-8 leading-relaxed">
        Sayfa taşınmış, silinmiş veya geçici olarak kullanılamıyor olabilir. En taze buketlerimizi keşfetmek için ana sayfaya dönebilirsiniz.
      </p>

      <div className="flex flex-wrap items-center justify-center gap-3">
        <Button asChild size="lg" className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold text-xs gap-2 px-6">
          <Link href="/">
            <House className="h-4 w-4" />
            Ana Sayfaya Dön
          </Link>
        </Button>

        <Button asChild variant="outline" size="lg" className="rounded-xl border-slate-200 hover:bg-white text-slate-800 font-semibold text-xs gap-2 px-6">
          <Link href="/kategori/tum-cicekler">
            <ShoppingBag className="h-4 w-4 text-emerald-700" />
            Tüm Çiçekleri İncele
          </Link>
        </Button>
      </div>

      <div className="mt-12 flex flex-wrap items-center justify-center gap-6 text-xs text-slate-500 font-medium">
        <Link href="/kategori/guller" className="hover:text-emerald-700 transition-colors">
          Güller
        </Link>
        <span>•</span>
        <Link href="/kategori/orkideler" className="hover:text-emerald-700 transition-colors">
          Orkideler
        </Link>
        <span>•</span>
        <Link href="/kategori/buketler" className="hover:text-emerald-700 transition-colors">
          Tasarım Buketler
        </Link>
        <span>•</span>
        <Link href="/iletisim" className="hover:text-emerald-700 transition-colors">
          İletişim & Destek
        </Link>
      </div>
    </div>
  );
}
