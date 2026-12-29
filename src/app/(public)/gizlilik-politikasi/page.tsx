import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

const TITLE = "Gizlilik politikası ve KVKK aydınlatma metni";

export const generateMetadata = () => contentMetadata("gizlilik-politikasi", TITLE, "Hangi kişisel verileri neden işlediğimiz ve haklarınız.");

export default async function PrivacyPage() {
  const settings = await getPublicSiteSettings();
  const seller = settings.legalName || settings.companyName;
  return (
    <ContentPage slug="gizlilik-politikasi" title={TITLE}>
      <p>Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu uyarınca veri sorumlusu {seller} tarafından hazırlanmıştır.</p>
      <h2>İşlediğimiz veriler</h2>
      <ul>
        <li>Üyelik: ad, e-posta, telefon, şifrenizin geri çevrilemez özeti.</li>
        <li>Sipariş: gönderen ve alıcının adı, telefonu, teslimat adresi, kart notu, fatura bilgileri.</li>
        <li>İletişim: bize yazdığınız mesajlar ve talepler.</li>
        <li>Özel gün hatırlatıcısı: kaydettiğiniz gün, kişi adı ve tarih.</li>
        <li>Güvenlik: işlem sırasında kullanılan IP adresi.</li>
      </ul>
      <p>Kart numaranızı görmeyiz ve saklamayız; kart bilgileri ödeme kuruluşu iyzico tarafından işlenir.</p>
      <h2>Amaç ve hukuki sebep</h2>
      <p>
        Verileri siparişi teslim etmek ve sözleşmeyi yerine getirmek, fatura gibi yasal yükümlülükleri karşılamak, taleplerinizi
        yanıtlamak ve kötüye kullanımı önlemek için işleriz. Kampanya e-postalarını yalnızca açık onayınızla göndeririz; her e-postadaki
        bağlantıdan listeden çıkabilirsiniz.
      </p>
      <h2>Aktarım</h2>
      <p>
        Verileri, hizmet için gereken ölçüde teslimat görevlisi, ödeme kuruluşu, e-posta ve barındırma hizmeti sağlayıcıları ile yetkili
        kurumlarla paylaşırız.
      </p>
      <h2>Saklama</h2>
      <p>Hesabınızı istediğiniz an silebilirsiniz. Sipariş ve fatura kayıtları yasal saklama süresi boyunca tutulur.</p>
      <h2>Haklarınız</h2>
      <p>
        Kanunun 11. maddesi uyarınca verilerinize erişme, düzeltilmesini veya silinmesini isteme, işlemeye itiraz etme haklarınız vardır.
        Başvurularınızı {settings.kepAddress || settings.email} adresine gönderebilirsiniz.
      </p>
    </ContentPage>
  );
}
