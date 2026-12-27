import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Mesafeli Satış Sözleşmesi | Florist Commerce" };

export default function DistanceSalesAgreementPage() {
  return (
    <LegalPage title="Mesafeli Satış Sözleşmesi" updatedAt="20 Ağustos 2026">
      <h2>1. Taraflar</h2>
      <p>
        İşbu sözleşme, Florist Commerce (&quot;Satıcı&quot;) ile web sitesi
        üzerinden sipariş veren müşteri (&quot;Alıcı&quot;) arasında,
        6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli
        Sözleşmeler Yönetmeliği çerçevesinde akdedilmiştir.
      </p>
      <h2>2. Sözleşmenin Konusu</h2>
      <p>
        Alıcının, Satıcıya ait internet sitesinden elektronik ortamda
        sipariş verdiği ürünün satışı ve teslimi ile ilgili tarafların hak
        ve yükümlülüklerini kapsar.
      </p>
      <h2>3. Ürün ve Ödeme Bilgileri</h2>
      <p>
        Sipariş edilen ürünün türü, adedi, satış bedeli, ödeme şekli ve
        teslimat bilgileri sipariş onay sayfasında ve sipariş onay
        e-postasında yer almaktadır.
      </p>
      <h2>4. Teslimat</h2>
      <p>
        Siparişler, seçilen teslimat bölgesine ve zaman dilimine göre aynı
        gün veya belirlenen tarihte teslim edilir. Çiçekler doğası gereği
        kolay bozulabilir ürünler olduğundan teslimat adresinde bir yetkili
        bulunması önerilir.
      </p>
      <h2>5. Cayma Hakkı</h2>
      <p>
        Mesafeli Sözleşmeler Yönetmeliği&apos;nin 15. maddesi uyarınca,
        çabuk bozulabilen veya son kullanma tarihi geçebilecek ürünlerde
        (taze kesim çiçekler dahil) cayma hakkı bulunmamaktadır.
      </p>
      <p className="text-sm italic">
        Bu metin genel bir şablondur; yayına almadan önce bir hukuk
        danışmanı tarafından gözden geçirilmesi önerilir.
      </p>
    </LegalPage>
  );
}
