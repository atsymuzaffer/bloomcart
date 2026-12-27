import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Gizlilik Politikası (KVKK) | Florist Commerce" };

export default function PrivacyPolicyPage() {
  return (
    <LegalPage title="Gizlilik Politikası ve KVKK Aydınlatma Metni" updatedAt="20 Ağustos 2026">
      <p>
        Florist Commerce (&quot;Şirket&quot;) olarak, 6698 sayılı Kişisel Verilerin
        Korunması Kanunu (&quot;KVKK&quot;) kapsamında veri sorumlusu sıfatıyla,
        kişisel verilerinizin işlenmesine ilişkin sizleri bilgilendirmek
        isteriz.
      </p>
      <h2>Toplanan Veriler</h2>
      <p>
        Sipariş oluşturma, üyelik ve iletişim süreçlerinde ad-soyad, e-posta,
        telefon numarası, teslimat adresi ve ödeme işlem bilgileri (kart
        bilgileriniz doğrudan tarafımızca saklanmaz, ödeme kuruluşu iyzico
        tarafından işlenir) toplanmaktadır.
      </p>
      <h2>İşleme Amaçları</h2>
      <p>
        Verileriniz; siparişlerinizin oluşturulması ve teslimi, müşteri
        hizmetleri desteği, yasal yükümlülüklerin yerine getirilmesi ve
        onayınız dahilinde pazarlama iletişimleri amacıyla işlenir.
      </p>
      <h2>Veri Sahibi Hakları</h2>
      <p>
        KVKK&apos;nın 11. maddesi uyarınca kişisel verilerinizin işlenip
        işlenmediğini öğrenme, düzeltilmesini veya silinmesini talep etme
        haklarına sahipsiniz. Taleplerinizi hello@example.com
        adresine iletebilirsiniz.
      </p>
      <p className="text-sm italic">
        Bu metin genel bir şablondur; yayına almadan önce bir hukuk
        danışmanı tarafından gözden geçirilmesi önerilir.
      </p>
    </LegalPage>
  );
}
