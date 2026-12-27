import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Kullanım Şartları | Florist Commerce" };

export default function TermsOfUsePage() {
  return (
    <LegalPage title="Kullanım Şartları" updatedAt="20 Ağustos 2026">
      <h2>Genel Hükümler</h2>
      <p>
        Bu web sitesini kullanarak aşağıdaki şartları kabul etmiş
        sayılırsınız. Şirket, sitenin içeriğini ve bu şartları önceden
        bildirimde bulunmaksızın değiştirme hakkını saklı tutar.
      </p>
      <h2>Hesap Sorumluluğu</h2>
      <p>
        Üyelik oluştururken verdiğiniz bilgilerin doğruluğundan siz
        sorumlusunuz. Hesap bilgilerinizin gizliliğini korumak sizin
        sorumluluğunuzdadır.
      </p>
      <h2>Fikri Mülkiyet</h2>
      <p>
        Sitedeki tüm içerik, tasarım ve görseller Şirkete aittir ve izinsiz
        kullanılamaz, çoğaltılamaz.
      </p>
      <h2>Sorumluluk Sınırlaması</h2>
      <p>
        Şirket, mücbir sebeplerden (hava koşulları, ulaşım kesintileri vb.)
        kaynaklanan teslimat gecikmelerinden sorumlu tutulamaz.
      </p>
      <p className="text-sm italic">
        Bu metin genel bir şablondur; yayına almadan önce bir hukuk
        danışmanı tarafından gözden geçirilmesi önerilir.
      </p>
    </LegalPage>
  );
}
