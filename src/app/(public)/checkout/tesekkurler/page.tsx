import Link from "next/link";
import { CheckCircle, ShieldCheck, Heart, Package } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { GiftNoteEditor } from "@/components/checkout/gift-note-editor";
import { getOrderGiftNoteDetails } from "@/lib/actions/checkout";
import { getGiftNoteTemplates } from "@/lib/data/settings";

export const metadata = {
  title: "Siparişiniz Alındı | Florist Commerce",
  description: "Siparişiniz başarıyla alındı. 15 dakika içinde hediye kartı notunuzu düzenleyebilirsiniz.",
};

export default async function ThankYouPage({
  searchParams,
}: {
  searchParams: Promise<{ siparis?: string; token?: string }>;
}) {
  const { siparis, token } = await searchParams;

  let orderDetails = null;
  let templates: { id: string; category: string; title: string; message: string }[] = [];

  if (siparis) {
    [orderDetails, templates] = await Promise.all([
      getOrderGiftNoteDetails(siparis, token),
      getGiftNoteTemplates(),
    ]);
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      {/* 1. Başarı Rozeti & Başlık */}
      <div className="flex flex-col items-center text-center gap-3 mb-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-700 shadow-xs">
          <CheckCircle className="h-9 w-9" weight="fill" aria-hidden />
        </div>
        <h1 className="font-heading text-3xl font-extrabold text-slate-900">Siparişiniz Alındı!</h1>
        {siparis ? (
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-mono font-bold text-slate-800">
            <Package className="h-4 w-4 text-emerald-700" />
            <span>Sipariş No: {siparis}</span>
          </div>
        ) : null}
        <p className="text-xs sm:text-sm text-muted-foreground max-w-lg mt-1">
          Siparişiniz atölyemize ulaştı. Taze çiçek ustalarımız siparişinizi hazırlamaya başlamadan önce, aşağıdaki panelden hediye kartı notunuzu gözden geçirebilir veya güncelleyebilirsiniz.
        </p>
      </div>

      {/* 2. 15 Dakikalık Hediye Kartı Notu Düzenleyici */}
      {siparis && orderDetails && (
        <div className="mb-8">
          <GiftNoteEditor
            orderNumber={siparis}
            initialMessage={orderDetails.cardMessage}
            giftNoteEditableUntil={orderDetails.giftNoteEditableUntil}
            templates={templates}
            accessToken={token}
          />
        </div>
      )}

      {/* 3. Güvence & İlerleme Bilgisi */}
      <div className="grid sm:grid-cols-2 gap-4 mb-8">
        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 mt-0.5">
            <ShieldCheck className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Sipariş Hazırlık Aşaması</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              15 dakikalık kart notu süresi dolduktan sonra siparişiniz kesim ve aranjman masasına alınır.
            </p>
          </div>
        </div>

        <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50/70 flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 mt-0.5">
            <Heart className="h-4 w-4" />
          </div>
          <div>
            <h4 className="text-xs font-bold text-slate-900">Özel Mühürlü Zarf</h4>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              Yazdığınız mesaj gizlilik esasıyla özel Florist Commerce hediye kartına basılır ve mühürlenir.
            </p>
          </div>
        </div>
      </div>

      {/* 4. Alt Butonlar */}
      <div className="flex flex-wrap justify-center gap-3">
        <Button asChild className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold px-6 h-10">
          <Link href="/">Alışverişe Devam Et</Link>
        </Button>
        <Button asChild variant="outline" className="border-slate-200 text-slate-800 rounded-xl text-xs font-bold px-6 h-10">
          <Link href="/hesabim/siparislerim">Siparişlerimi İncele</Link>
        </Button>
      </div>
    </div>
  );
}

