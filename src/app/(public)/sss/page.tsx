import type { Metadata } from "next";
import Link from "next/link";
import { FaqJsonLd } from "@/components/seo/json-ld";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getActiveDeliveryZones, getPublicSiteSettings } from "@/lib/data/settings";
import { formatCurrency } from "@/lib/format";

export const metadata: Metadata = { title: "Sıkça sorulan sorular", description: "Teslimat, ödeme, iptal ve kart notu hakkında kısa yanıtlar." };

export default async function FaqPage() {
  const [settings, zones] = await Promise.all([getPublicSiteSettings(), getActiveDeliveryZones()]);
  const districts = zones.flatMap((zone) => zone.districts);
  // Yanıtlar mağaza ayarlarından üretilir, böylece gerçekle çelişmez
  const faqs = [
    districts.length > 0 && { question: "Nerelere teslimat yapıyorsunuz?", answer: `${districts.join(", ")} ilçelerine teslimat yapıyoruz. Listede olmayan bir yer için bizi arayın.` },
    zones.length > 0 && { question: "Bugün teslimat mümkün mü?", answer: `Evet, son sipariş saatinden önce verirseniz. ${zones.map((zone) => `${zone.name}: ${zone.sameDayCutoffTime}`).join(", ")}. Saat geçtiyse yarını seçebilirsiniz.` },
    zones.length > 0 && {
      question: "Teslimat ücreti ne kadar?",
      answer: `${zones.map((zone) => `${zone.name}: ${Number(zone.fee) > 0 ? formatCurrency(Number(zone.fee)) : "ücretsiz"}`).join(", ")}.${settings.freeShippingThreshold > 0 ? ` ${formatCurrency(settings.freeShippingThreshold)} ve üzeri siparişte teslimat ücretsizdir.` : ""}`,
    },
    { question: "Kart notumu sonradan değiştirebilir miyim?", answer: "Siparişten sonraki 15 dakika içinde sipariş sayfanızdan değiştirebilirsiniz. Süre geçtiyse çiçek yola çıkmadan bizi arayın." },
    { question: "Adımı gizleyebilir miyim?", answer: "Evet. Ödeme sayfasında adınızın alıcıya söylenmemesini seçebilirsiniz. Karta adınızı yazmayız." },
    { question: "Alıcı evde yoksa ne olur?", answer: "Önce alıcıyı ararız. Ulaşamazsak sizinle görüşüp ne yapacağımıza birlikte karar veririz." },
    { question: "Siparişimi nasıl iptal ederim?", answer: "Sipariş sayfanızdaki iptal düğmesini kullanın. Çiçek hazırlanmaya başlamadan yapılan talepleri kabul ediyoruz." },
    { question: "Siparişim nerede?", answer: "Sipariş takibi sayfasına sipariş numaranızı ve telefonunuzu yazın, bulunduğu aşamayı görün." },
    { question: "Şirket adına fatura alabilir miyim?", answer: "Evet. Ödeme sayfasında faturayı şirket adına seçip vergi bilgilerinizi yazın." },
  ].filter((faq) => !!faq);

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:py-16">
      <FaqJsonLd items={faqs} />
      <h1 className="mb-8 font-heading text-4xl font-semibold lg:text-5xl">Sıkça sorulan sorular</h1>
      <Accordion type="single" collapsible className="border-t border-border">
        {faqs.map((faq) => (
          <AccordionItem key={faq.question} value={faq.question}>
            <AccordionTrigger className="py-5 text-left text-lg font-semibold">{faq.question}</AccordionTrigger>
            <AccordionContent className="pb-6 text-lg leading-relaxed text-slate-700">{faq.answer}</AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
      <p className="mt-8 text-lg">Yanıtı bulamadınız mı? <Link href="/iletisim" className="font-semibold text-primary underline underline-offset-4">Bize yazın</Link>.</p>
    </div>
  );
}
