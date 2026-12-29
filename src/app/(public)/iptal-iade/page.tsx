import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

const TITLE = "İptal ve iade koşulları";

export const generateMetadata = () => contentMetadata("iptal-iade", TITLE, "Siparişinizi nasıl iptal edeceğiniz ve sorun olursa ne yapacağınız.");

export default async function ReturnsPage() {
  const settings = await getPublicSiteSettings();
  return (
    <ContentPage slug="iptal-iade" title={TITLE}>
      <h2>İptal</h2>
      <p>
        Çiçeğiniz hazırlanmaya başlamadan iptal isteyebilirsiniz. Sipariş sayfanızdaki iptal düğmesini kullanın. Ödemesi alınmamış sipariş
        hemen iptal olur; ödenmiş siparişte talebinizi onayladığımızda ücret, ödeme yaptığınız karta ya da hesaba iade edilir.
      </p>
      <p>Hazırlığı başlamış siparişte talebinizi yine iletebilirsiniz, durumu değerlendirip size yanıt veririz.</p>
      <h2>Hasarlı, eksik ya da yanlış teslimat</h2>
      <p>
        Çiçek size veya alıcıya sorunlu ulaştıysa fotoğrafını çekip mümkün olan en kısa sürede bize ulaşın. Yasal haklarınız çerçevesinde
        yenisini gönderir ya da ücretini iade ederiz.
      </p>
      <h2>Cayma hakkı</h2>
      <p>
        Taze çiçek çabuk bozulan bir üründür, bu yüzden 14 günlük cayma hakkı kapsamı dışındadır. Vazo ve oyuncak gibi bozulmayan ürünleri,
        kullanılmamış olarak 14 gün içinde iade edebilirsiniz.
      </p>
      <h2>İletişim</h2>
      <p>{settings.phone}, {settings.email}</p>
    </ContentPage>
  );
}
