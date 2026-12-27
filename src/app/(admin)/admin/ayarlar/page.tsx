import { getSiteSettings } from "@/lib/data/settings";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Mağaza Ayarları | Admin Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const settings = await getSiteSettings();

  const initialData = {
    siteName: settings?.siteName ?? "Florist Commerce",
    companyName: settings?.companyName ?? "Example Florist",
    logoUrl: settings?.logoUrl ?? null,
    mobileLogoUrl: settings?.mobileLogoUrl ?? null,
    footerLogoUrl: settings?.footerLogoUrl ?? null,
    darkLogoUrl: settings?.darkLogoUrl ?? null,
    faviconUrl: settings?.faviconUrl ?? null,
    phone: settings?.phone ?? "+1 (555) 000-0000",
    whatsapp: settings?.whatsapp ?? null,
    email: settings?.email ?? "hello@example.com",
    address: settings?.address ?? "Example City",
    footerAboutText: settings?.footerAboutText ?? "Sevdiklerinize en taze duyguları, usta floristlerin hazırladığı butik çiçek aranjmanları ve aynı gün teslimat güvencesiyle ulaştırıyoruz.",
    footerCopyrightText: settings?.footerCopyrightText ?? "Example Florist. Tüm hakları saklıdır.",
    footerSecurityText: settings?.footerSecurityText ?? "256-Bit SSL Güvenli Ödeme",
    footerPaymentMethodsText: settings?.footerPaymentMethodsText ?? "MasterCard / Visa / Troy / İyzico",
    freeShippingThreshold: settings?.freeShippingThreshold ? Number(settings.freeShippingThreshold) : 1500,
    sameDayCutoffDefault: settings?.sameDayCutoffDefault ?? "17:00",
    minOrderAmount: settings?.minOrderAmount ? Number(settings.minOrderAmount) : 250,
    announcementText: settings?.announcementText ?? null,
    announcementActive: settings?.announcementActive ?? true,
    announcementUrl: settings?.announcementUrl ?? null,
    instagramUrl: settings?.instagramUrl ?? null,
    facebookUrl: settings?.facebookUrl ?? null,
    twitterUrl: settings?.twitterUrl ?? null,
    youtubeUrl: settings?.youtubeUrl ?? null,
    tiktokUrl: settings?.tiktokUrl ?? null,
    metaTitle: settings?.metaTitle ?? null,
    metaDescription: settings?.metaDescription ?? null,
    ogImageUrl: settings?.ogImageUrl ?? null,
    iyzicoEnabled: settings?.iyzicoEnabled ?? false,
    iyzicoTestMode: settings?.iyzicoTestMode ?? true,
    iyzicoApiKey: settings?.iyzicoApiKey ?? null,
    iyzicoSecretKey: settings?.iyzicoSecretKey ? "••••••••••••••••" : null,
    iyzicoBaseUrl: settings?.iyzicoBaseUrl ?? null,
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Mağaza ve Entegrasyon Ayarları</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sitenizin kurumsal bilgileri, logo & marka görünümü, İyzico online ödeme anahtarları, teslimat kuralları ve sosyal medya hesaplarını buradan yönetebilirsiniz.
        </p>
      </div>

      <SettingsForm initialSettings={initialData} />
    </div>
  );
}


