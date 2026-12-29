import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

const TITLE = "Çerez politikası";

export const generateMetadata = () => contentMetadata("cerez-politikasi", TITLE, "Sitede kullanılan çerezler ve tarayıcı kayıtları.");

export default async function CookiePage() {
  const settings = await getPublicSiteSettings();
  return (
    <ContentPage slug="cerez-politikasi" title={TITLE}>
      <p>{settings.companyName} yalnızca sitenin çalışması için gereken kayıtları kullanır. Reklam veya izleme çerezi kullanmayız.</p>
      <h2>Kullandığımız kayıtlar</h2>
      <ul>
        <li><strong>Oturum çerezleri:</strong> Giriş yaptığınızda sizi tanır ve formları korur. Çıkış yapınca silinir.</li>
        <li><strong>Sepet:</strong> Seçtiğiniz ürünler tarayıcınızda saklanır.</li>
        <li><strong>Tercihler:</strong> Teslimat ilçeniz, yazdığınız kart notu ve üye değilseniz favorileriniz tarayıcınızda saklanır.</li>
        <li><strong>Ödeme formu taslağı:</strong> Sekmeyi kapatınca silinir.</li>
      </ul>
      <h2>Nasıl silersiniz?</h2>
      <p>Tarayıcınızın ayarlarından site verilerini silebilirsiniz. Bu durumda sepetiniz boşalır ve oturumunuz kapanır.</p>
    </ContentPage>
  );
}
