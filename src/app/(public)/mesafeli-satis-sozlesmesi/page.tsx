import { ContentPage, contentMetadata } from "@/components/shared/content-page";
import { getPublicSiteSettings } from "@/lib/data/settings";

const TITLE = "Mesafeli satış sözleşmesi";

export const generateMetadata = () => contentMetadata("mesafeli-satis-sozlesmesi", TITLE, "Sipariş verirken onayladığınız mesafeli satış sözleşmesi.");

export default async function DistanceSalesPage() {
  const settings = await getPublicSiteSettings();
  const seller = settings.legalName || settings.companyName;
  return (
    <ContentPage slug="mesafeli-satis-sozlesmesi" title={TITLE}>
      <h2>1. Taraflar</h2>
      <p>Satıcı:</p>
      <ul>
        <li>Unvan: {seller}</li>
        <li>Adres: {settings.address}</li>
        <li>Telefon: {settings.phone}</li>
        <li>E-posta: {settings.email}</li>
        {settings.taxNumber && <li>Vergi dairesi ve numarası: {settings.taxOffice} {settings.taxNumber}</li>}
        {settings.mersisNo && <li>MERSİS: {settings.mersisNo}</li>}
        {settings.kepAddress && <li>KEP: {settings.kepAddress}</li>}
      </ul>
      <p>Alıcı: Sipariş formunda adı ve iletişim bilgileri yer alan kişi veya kurum.</p>
      <h2>2. Konu</h2>
      <p>
        Alıcının {settings.companyName} internet sitesinden verdiği siparişin satışı ve teslimi. Taraflar 6502 sayılı Tüketicinin
        Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümlerine tabidir.
      </p>
      <h2>3. Ürün, fiyat ve ödeme</h2>
      <p>
        Ürünün adı, adedi, vergiler dahil fiyatı, teslimat ücreti ve ödeme şekli sipariş sayfasındaki ön bilgilendirme formunda ve
        sipariş kaydında yer alır. Bu bilgiler sözleşmenin parçasıdır.
      </p>
      <h2>4. Teslimat</h2>
      <p>
        Ürün, alıcının seçtiği gün ve saat aralığında, bildirdiği adrese teslim edilir. Adres veya telefon hatası ya da alıcının adreste
        bulunmaması nedeniyle teslim edilemeyen siparişler için {settings.companyName} siparişi verenle iletişime geçer.
      </p>
      <h2>5. Cayma hakkı</h2>
      <p>
        Yönetmeliğin 15. maddesi uyarınca çabuk bozulabilen ürünlerde, taze çiçekler dahil, 14 günlük cayma hakkı kullanılamaz. Vazo ve
        oyuncak gibi bozulmayan ürünlerde alıcı, teslimattan itibaren 14 gün içinde yukarıdaki iletişim bilgilerine bildirerek cayabilir.
      </p>
      <h2>6. Ayıplı ürün</h2>
      <p>Hasarlı, eksik veya siparişten farklı teslim edilen üründe alıcının 6502 sayılı Kanundan doğan hakları saklıdır.</p>
      <h2>7. Uyuşmazlık</h2>
      <p>Uyuşmazlıklarda Ticaret Bakanlığının ilan ettiği parasal sınırlara göre Tüketici Hakem Heyetleri ve Tüketici Mahkemeleri yetkilidir.</p>
    </ContentPage>
  );
}
