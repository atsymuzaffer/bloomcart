import { LegalPage } from "@/components/legal/legal-page";

export const metadata = { title: "Çerez Politikası | Florist Commerce" };

export default function CookiePolicyPage() {
  return (
    <LegalPage title="Çerez Politikası" updatedAt="20 Ağustos 2026">
      <p>
        Web sitemiz, kullanıcı deneyimini geliştirmek amacıyla çerezler
        (cookies) kullanmaktadır.
      </p>
      <h2>Kullanılan Çerez Türleri</h2>
      <p>
        <strong>Zorunlu çerezler:</strong> Oturum yönetimi ve sepet
        işlevselliği için gereklidir, devre dışı bırakılamaz.
        <br />
        <strong>Tercih çerezleri:</strong> Dil ve görüntüleme tercihlerinizi
        hatırlamak için kullanılır.
        <br />
        <strong>Analitik çerezler:</strong> Site kullanımını anlayarak
        deneyimi iyileştirmek için kullanılır.
      </p>
      <h2>Çerez Tercihleri</h2>
      <p>
        Tarayıcı ayarlarınızdan çerezleri yönetebilir veya silebilirsiniz.
        Zorunlu çerezlerin devre dışı bırakılması, sitenin bazı
        özelliklerinin çalışmamasına neden olabilir.
      </p>
      <p className="text-sm italic">
        Bu metin genel bir şablondur; yayına almadan önce bir hukuk
        danışmanı tarafından gözden geçirilmesi önerilir.
      </p>
    </LegalPage>
  );
}
