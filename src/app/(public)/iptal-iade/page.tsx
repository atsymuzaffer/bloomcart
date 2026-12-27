import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "İptal ve İade Koşulları | Florist Commerce" };

export default function CancellationPolicyPage() {
  return (
    <LegalPage title="İptal ve İade Koşulları" updatedAt="20 Ağustos 2026">
      <h2>İptal Koşulları</h2>
      <p>
        Siparişiniz hazırlanmaya başlamadan önce (genellikle sipariş sonrası
        ilk 2 saat içinde) ücretsiz olarak iptal edilebilir. Hazırlık
        aşamasına geçen siparişlerde iptal talebi kabul edilmeyebilir.
      </p>
      <h2>İade Koşulları</h2>
      <p>
        Çiçekler çabuk bozulabilen ürünler kategorisinde olduğundan, teslim
        edilmiş ürünlerde iade kabul edilmemektedir. Ancak ürünün hasarlı,
        eksik veya siparişten farklı teslim edilmesi durumunda, teslimattan
        itibaren 24 saat içinde fotoğraflı olarak bildirilen talepler
        değerlendirilerek ücretsiz yeniden gönderim veya iade sağlanır.
      </p>
      <h2>Talep Süreci</h2>
      <p>
        İptal ve iade taleplerinizi Hesabım &gt; Siparişlerim sayfasından
        veya hello@example.com adresinden iletebilirsiniz.
      </p>
      <p className="text-sm italic">
        Bu metin genel bir şablondur; yayına almadan önce bir hukuk
        danışmanı tarafından gözden geçirilmesi önerilir.
      </p>
    </LegalPage>
  );
}
