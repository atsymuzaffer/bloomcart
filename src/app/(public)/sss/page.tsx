import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export const metadata = {
  title: "Sıkça Sorulan Sorular | Florist Commerce",
};

const faqs = [
  {
    question: "Aynı gün teslimat nasıl çalışıyor?",
    answer:
      "Bulunduğunuz bölgenin kesim saatinden önce (genellikle 13:00-14:00 arası) verilen siparişler, aynı gün içinde belirttiğiniz saat aralığında teslim edilir. Kesim saatini geçen siparişler bir sonraki gün teslim edilir.",
  },
  {
    question: "Çiçeklerin tazeliği garantili mi?",
    answer:
      "Evet. Çiçeklerimiz sipariş günü tedarikçilerimizden temin edilir ve en az 7 gün taze kalacak şekilde hazırlanır. Herhangi bir sorun yaşarsanız 48 saat içinde bizimle iletişime geçebilirsiniz.",
  },
  {
    question: "Siparişimi verdikten sonra değişiklik yapabilir miyim?",
    answer:
      "Siparişiniz hazırlanmaya başlamadan önce (genellikle sipariş sonrası 2 saat içinde) teslimat adresi, tarihi veya kart mesajında değişiklik yapabilirsiniz. Hesabım > Siparişlerim bölümünden bize ulaşabilirsiniz.",
  },
  {
    question: "Hangi şehirlere teslimat yapıyorsunuz?",
    answer:
      "Şu anda İstanbul genelinde belirli ilçelere aynı gün teslimat yapıyoruz. Diğer şehirler için kurumsal siparişler sayfamızdan bize ulaşabilirsiniz.",
  },
  {
    question: "İade ve iptal koşulları nelerdir?",
    answer:
      "Çiçekler doğası gereği çabuk bozulan ürünler olduğundan, hazırlanmaya başlamış siparişlerde iptal/iade yapılamamaktadır. Detaylar için İptal ve İade Koşulları sayfamızı inceleyebilirsiniz.",
  },
  {
    question: "Kurumsal ve toplu siparişler için indirim var mı?",
    answer:
      "Evet, düzenli veya toplu kurumsal siparişler için özel fiyatlandırma sunuyoruz. Kurumsal Siparişler sayfamızdaki formu doldurarak bizimle iletişime geçebilirsiniz.",
  },
];

export default function FaqPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-semibold">Sıkça Sorulan Sorular</h1>
      <Accordion type="single" collapsible className="mt-8">
        {faqs.map((faq, i) => (
          <AccordionItem key={i} value={`item-${i}`}>
            <AccordionTrigger className="text-left font-heading text-base">
              {faq.question}
            </AccordionTrigger>
            <AccordionContent className="text-muted-foreground">
              {faq.answer}
            </AccordionContent>
          </AccordionItem>
        ))}
      </Accordion>
    </div>
  );
}
