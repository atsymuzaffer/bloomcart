import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

const TITLE = "Kullanım şartları";

export const generateMetadata = () => contentMetadata("kullanim-sartlari", TITLE, "Siteyi kullanırken geçerli olan şartlar.");

export default async function TermsPage() {
  const settings = await getPublicSiteSettings();
  const seller = settings.legalName || settings.companyName;
  return (
    <ContentPage slug="kullanim-sartlari" title={TITLE}>
      <p>{settings.companyName} sitesini kullanan herkes bu şartları kabul etmiş sayılır. Site {seller} tarafından işletilir.</p>
      <h2>Üyelik</h2>
      <p>Bilgilerinizi doğru vermek ve şifrenizi korumak sizin sorumluluğunuzdadır. Hesabınızı istediğiniz an silebilirsiniz.</p>
      <h2>Ürün görselleri</h2>
      <p>Çiçekler doğal ürünlerdir. Renk, açılma durumu ve düzen görselden küçük farklar gösterebilir.</p>
      <h2>Fiyat ve stok</h2>
      <p>Fiyatlar vergiler dahildir. Sipariş verildiği andaki fiyat geçerlidir.</p>
      <h2>Yorumlar</h2>
      <p>Yalnızca ürünü teslim alan üyeler yorum yazabilir. Hakaret, reklam ve kişisel veri içeren yorumlar yayınlanmaz.</p>
      <h2>İçerik hakları</h2>
      <p>Sitedeki metin ve görseller izinsiz kullanılamaz.</p>
    </ContentPage>
  );
}
