import "server-only";
import { isEmailConfigured } from "@/lib/email";
import { getEditableSiteSettings } from "@/lib/data/settings";
import { getIyzicoConfig } from "@/lib/iyzico";
import { prisma } from "@/lib/prisma";

export interface SetupItem { label: string; detail: string; href?: string }

/** Yayına çıkmadan önce tamamlanması gereken eksikler. */
export async function getSetupProblems(): Promise<SetupItem[]> {
  const [settings, iyzico, zones, slots] = await Promise.all([
    getEditableSiteSettings(),
    getIyzicoConfig(),
    prisma.deliveryZone.count({ where: { isActive: true } }),
    prisma.deliverySlot.count({ where: { isAvailable: true } }),
  ]);
  const settingsPage = "/admin/ayarlar";
  const items: (SetupItem | false)[] = [
    !iyzico.isConfigured && !settings.bankTransferEnabled && {
      label: "Ödeme yöntemi yok",
      detail: "Mağaza deneme modunda: siparişler ödeme alınmadan kaydediliyor. iyzico anahtarlarını girin ya da havaleyi açın.",
      href: settingsPage,
    },
    iyzico.isConfigured && settings.iyzicoTestMode && {
      label: "iyzico test modunda",
      detail: "Kartlardan gerçek para çekilmez. Canlı anahtarları girip test modunu kapatın.",
      href: settingsPage,
    },
    !isEmailConfigured && {
      label: "E-posta gönderilmiyor",
      detail: "Sipariş onayı, şifre yenileme ve hatırlatmalar için sunucuda RESEND_API_KEY ve RESEND_FROM_EMAIL tanımlanmalı.",
    },
    !process.env.CRON_SECRET && {
      label: "Zamanlanmış görevler kapalı",
      detail: "Hatırlatmalar ve ödenmeyen siparişlerin iptali için CRON_SECRET tanımlayıp /api/cron adresini düzenli çağırın.",
    },
    !(settings.legalName && settings.taxNumber) && {
      label: "Yasal bilgiler eksik",
      detail: "Sözleşme ve iletişim sayfasında ticari unvan, vergi numarası ve MERSİS görünmeli. Metinleri bir hukukçuya kontrol ettirin.",
      href: settingsPage,
    },
    (settings.email.endsWith("example.com") || settings.phone.includes("000")) && {
      label: "Örnek iletişim bilgileri duruyor",
      detail: "Müşterilerin göreceği telefon, e-posta ve adresi yazın.",
      href: settingsPage,
    },
    zones === 0 && { label: "Teslimat bölgesi yok", detail: "Bölge eklenmeden sipariş verilemez.", href: "/admin/teslimat-bolgeleri" },
    slots === 0 && { label: "Teslimat saati yok", detail: "En az bir saat aralığı açık olmalı.", href: "/admin/teslimat-saatleri" },
  ];
  return items.filter((item) => item !== false);
}
