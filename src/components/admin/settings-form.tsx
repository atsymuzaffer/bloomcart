"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { updateSiteSettings } from "@/lib/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Gear,
  CreditCard,
  Truck,
  Megaphone,
  ShareNetwork,
  Globe,
  CheckCircle,
  ShieldCheck,
  Eye,
  EyeSlash,
  Palette,
} from "@phosphor-icons/react/ssr";
import { ImageUploadInput } from "@/components/admin/image-upload-input";

interface SettingsData {
  siteName: string;
  companyName: string;
  logoUrl?: string | null;
  mobileLogoUrl?: string | null;
  footerLogoUrl?: string | null;
  darkLogoUrl?: string | null;
  faviconUrl?: string | null;
  phone: string;
  whatsapp: string | null;
  email: string;
  address: string;
  footerAboutText?: string | null;
  footerCopyrightText?: string | null;
  footerSecurityText?: string | null;
  footerPaymentMethodsText?: string | null;
  freeShippingThreshold: number;
  sameDayCutoffDefault: string;
  minOrderAmount: number;
  announcementText: string | null;
  announcementActive: boolean;
  announcementUrl: string | null;
  instagramUrl: string | null;
  facebookUrl: string | null;
  twitterUrl: string | null;
  youtubeUrl: string | null;
  tiktokUrl: string | null;
  metaTitle: string | null;
  metaDescription: string | null;
  ogImageUrl: string | null;
  iyzicoEnabled: boolean;
  iyzicoTestMode: boolean;
  iyzicoApiKey: string | null;
  iyzicoSecretKey: string | null;
  iyzicoBaseUrl: string | null;
}

export function SettingsForm({ initialSettings }: { initialSettings: SettingsData }) {
  const [activeTab, setActiveTab] = useState<"general" | "brand" | "delivery" | "payment" | "announcement" | "social" | "seo">("general");
  const [saving, setSaving] = useState(false);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [showSecretKey, setShowSecretKey] = useState(false);

  const { register, handleSubmit, watch, setValue, reset } = useForm<SettingsData>({
    defaultValues: initialSettings,
  });

  useEffect(() => {
    reset(initialSettings);
  }, [initialSettings, reset]);

  const iyzicoEnabled = watch("iyzicoEnabled");
  const iyzicoTestMode = watch("iyzicoTestMode");
  const announcementActive = watch("announcementActive");

  const onSubmit = async (data: SettingsData) => {
    setSaving(true);
    setSuccessMsg(null);
    try {
      const res = await updateSiteSettings({
        ...data,
        freeShippingThreshold: Number(data.freeShippingThreshold),
        minOrderAmount: Number(data.minOrderAmount),
        footerAboutText: data.footerAboutText,
        footerCopyrightText: data.footerCopyrightText,
        footerSecurityText: data.footerSecurityText,
        footerPaymentMethodsText: data.footerPaymentMethodsText,
        logoUrl: data.logoUrl,
        mobileLogoUrl: data.mobileLogoUrl,
        footerLogoUrl: data.footerLogoUrl,
        darkLogoUrl: data.darkLogoUrl,
        faviconUrl: data.faviconUrl,
        ogImageUrl: data.ogImageUrl,
        whatsapp: data.whatsapp,
        announcementText: data.announcementText,
        announcementUrl: data.announcementUrl,
        instagramUrl: data.instagramUrl,
        facebookUrl: data.facebookUrl,
        twitterUrl: data.twitterUrl,
        youtubeUrl: data.youtubeUrl,
        tiktokUrl: data.tiktokUrl,
        metaTitle: data.metaTitle,
        metaDescription: data.metaDescription,
        iyzicoApiKey: data.iyzicoApiKey,
        iyzicoSecretKey: data.iyzicoSecretKey,
        iyzicoBaseUrl: data.iyzicoBaseUrl,
      });
      if (res.success) {
        setSuccessMsg("Ayarlar başarıyla kaydedildi ve tüm siteye uygulandı.");
        setTimeout(() => setSuccessMsg(null), 4000);
      }
    } catch (error) {
      console.error(error);
    } finally {
      setSaving(false);
    }
  };

  const tabs = [
    { id: "general", label: "Genel Bilgiler", icon: Gear },
    { id: "brand", label: "Marka & Logo", icon: Palette },
    { id: "payment", label: "İyzico Ödeme", icon: CreditCard },
    { id: "delivery", label: "Teslimat Kuralları", icon: Truck },
    { id: "announcement", label: "Duyuru Barı", icon: Megaphone },
    { id: "social", label: "Sosyal Medya", icon: ShareNetwork },
    { id: "seo", label: "SEO & Meta", icon: Globe },
  ] as const;


  return (
    <div className="flex flex-col gap-6">
      {/* Tab Navigasyonu */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-3">
        {tabs.map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`flex items-center gap-2 px-4 py-2 text-xs font-bold rounded-xl transition-all ${
                isActive
                  ? "bg-slate-900 text-white shadow-xs"
                  : "bg-white text-slate-600 hover:bg-slate-100 border border-slate-200"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        
        {/* 1. Genel Bilgiler Sekmesi */}
        {activeTab === "general" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-3">
              Mağaza & İletişim Bilgileri
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="siteName" className="text-xs font-bold text-slate-700">Site Adı</Label>
                <Input id="siteName" {...register("siteName")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="companyName" className="text-xs font-bold text-slate-700">Firma Resmi Unvanı</Label>
                <Input id="companyName" {...register("companyName")} className="rounded-xl" />
              </div>
            </div>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="phone" className="text-xs font-bold text-slate-700">Müşteri Hizmetleri Telefonu</Label>
                <Input id="phone" {...register("phone")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="whatsapp" className="text-xs font-bold text-slate-700">WhatsApp Destek Hattı</Label>
                <Input id="whatsapp" {...register("whatsapp")} placeholder="05XX XXX XX XX" className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="email" className="text-xs font-bold text-slate-700">Destek E-Posta Adresi</Label>
                <Input id="email" type="email" {...register("email")} className="rounded-xl" />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="address" className="text-xs font-bold text-slate-700">Mağaza / Merkez Adresi</Label>
              <Textarea id="address" {...register("address")} className="rounded-xl min-h-[70px]" />
            </div>
          </div>
        )}

        {/* 2. Marka & Görünüm Sekmesi */}
        {activeTab === "brand" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-5">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-3 flex items-center gap-2">
              <Palette className="h-5 w-5 text-emerald-700" />
              <span>Marka, Logo & Görsel Ayarları</span>
            </h3>

            <div className="grid sm:grid-cols-2 gap-4">
              <ImageUploadInput
                label="Desktop Logo (Üst Header)"
                value={watch("logoUrl")}
                onChange={(url) => setValue("logoUrl", url)}
                placeholder="/icon.svg veya dosya yükleyin"
                helpText="Boş bırakılırsa varsayılan özgün logo kullanılır."
              />
              <ImageUploadInput
                label="Mobil Logo"
                value={watch("mobileLogoUrl")}
                onChange={(url) => setValue("mobileLogoUrl", url)}
                placeholder="/icon.svg veya dosya yükleyin"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <ImageUploadInput
                label="Footer Logo (Alt Bilgi Alanı)"
                value={watch("footerLogoUrl")}
                onChange={(url) => setValue("footerLogoUrl", url)}
                placeholder="https://... veya dosya yükleyin"
              />
              <ImageUploadInput
                label="Koyu Tema / Dark Logo"
                value={watch("darkLogoUrl")}
                onChange={(url) => setValue("darkLogoUrl", url)}
                placeholder="https://... veya dosya yükleyin"
              />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <ImageUploadInput
                label="Favicon (Tarayıcı Sekme İkonu)"
                value={watch("faviconUrl")}
                onChange={(url) => setValue("faviconUrl", url)}
                aspectRatio="square"
                placeholder="/favicon.ico veya dosya yükleyin"
              />
              <ImageUploadInput
                label="Varsayılan Paylaşım Görseli (OpenGraph)"
                value={watch("ogImageUrl")}
                onChange={(url) => setValue("ogImageUrl", url)}
                placeholder="https://... veya dosya yükleyin"
              />
            </div>

            {/* Footer Metinleri */}
            <div className="space-y-4 pt-4 border-t border-slate-100">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-800">
                Footer (Alt Bilgi Alanı) Metinleri
              </h4>
              
              <div className="space-y-1.5">
                <Label htmlFor="footerAboutText" className="text-xs font-bold text-slate-700">
                  Footer Tanıtım / Hakkında Yazısı
                </Label>
                <Textarea
                  id="footerAboutText"
                  {...register("footerAboutText")}
                  placeholder="Sevdiklerinize en taze duyguları, usta floristlerin hazırladığı butik çiçek aranjmanları..."
                  className="rounded-xl text-xs min-h-[60px]"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="footerCopyrightText" className="text-xs font-bold text-slate-700">
                  Footer Telif & Copyright Metni
                </Label>
                <Input
                  id="footerCopyrightText"
                  {...register("footerCopyrightText")}
                  placeholder="Example Florist. Tüm hakları saklıdır."
                  className="rounded-xl text-xs"
                />
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="footerSecurityText" className="text-xs font-bold text-slate-700">
                    Footer Güvenlik / SSL Rozeti Metni
                  </Label>
                  <Input
                    id="footerSecurityText"
                    {...register("footerSecurityText")}
                    placeholder="256-Bit SSL Güvenli Ödeme"
                    className="rounded-xl text-xs"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="footerPaymentMethodsText" className="text-xs font-bold text-slate-700">
                    Footer Kabul Edilen Ödeme Yöntemleri Metni
                  </Label>
                  <Input
                    id="footerPaymentMethodsText"
                    {...register("footerPaymentMethodsText")}
                    placeholder="MasterCard / Visa / Troy / İyzico"
                    className="rounded-xl text-xs"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 3. İyzico Ödeme Entegrasyonu Sekmesi */}
        {activeTab === "payment" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-6">
            <div className="flex items-start justify-between border-b pb-4">
              <div>
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-emerald-700" />
                  <span>İyzico Güvenli Ödeme Entegrasyonu</span>
                </h3>
                <p className="text-xs text-muted-foreground mt-1">
                  Kredi ve banka kartı ile online tahsilat için İyzico API anahtarlarınızı yapılandırın.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="iyzicoEnabled"
                  {...register("iyzicoEnabled")}
                  className="h-4 w-4 rounded-md border-slate-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="iyzicoEnabled" className="text-xs font-bold text-slate-900 cursor-pointer">
                  {iyzicoEnabled ? "Entegrasyon Aktif" : "Entegrasyon Pasif"}
                </Label>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <p className="font-bold text-slate-900">Çalışma Modu</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {iyzicoTestMode ? "Şu an Sandbox (Test) modunda. Gerçek kartlardan para çekilmez." : "Canlı (Production) modunda. Gerçek ödemeler hesabınıza aktarılır."}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="iyzicoTestMode"
                  {...register("iyzicoTestMode")}
                  className="h-4 w-4 rounded-md border-slate-300 text-primary focus:ring-primary"
                />
                <Label htmlFor="iyzicoTestMode" className="text-xs font-bold text-slate-700 cursor-pointer">
                  Test (Sandbox) Modu
                </Label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="iyzicoApiKey" className="text-xs font-bold text-slate-700">İyzico API Key</Label>
                <Input
                  id="iyzicoApiKey"
                  {...register("iyzicoApiKey")}
                  placeholder="sandbox-..."
                  className="rounded-xl font-mono text-xs"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="iyzicoSecretKey" className="text-xs font-bold text-slate-700">İyzico Secret Key</Label>
                  <button
                    type="button"
                    onClick={() => setShowSecretKey(!showSecretKey)}
                    className="text-[11px] font-bold text-slate-500 hover:text-slate-900 flex items-center gap-1"
                  >
                    {showSecretKey ? <EyeSlash className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                    <span>{showSecretKey ? "Gizle" : "Göster"}</span>
                  </button>
                </div>
                <Input
                  id="iyzicoSecretKey"
                  type={showSecretKey ? "text" : "password"}
                  {...register("iyzicoSecretKey")}
                  placeholder="Mevcut secret korunuyor (Değiştirmek için yeni anahtar girin)"
                  className="rounded-xl font-mono text-xs"
                />
                <p className="text-[10px] text-muted-foreground">
                  Güvenlik nedeniyle secret anahtarınız tarayıcıya açık olarak gönderilmez. Değiştirmek istemiyorsanız bu alanı boş veya maskeli bırakın.
                </p>
              </div>


              <div className="space-y-1.5">
                <Label htmlFor="iyzicoBaseUrl" className="text-xs font-bold text-slate-700">İyzico API URL</Label>
                <Input
                  id="iyzicoBaseUrl"
                  {...register("iyzicoBaseUrl")}
                  placeholder="https://sandbox-api.iyzipay.com veya https://api.iyzipay.com"
                  className="rounded-xl font-mono text-xs"
                />
              </div>
            </div>

            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-xs text-emerald-950 font-medium flex items-start gap-2.5">
              <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Güvenlik Doğrulaması:</p>
                <p className="text-[11px] mt-0.5 text-emerald-900">
                  Tanımladığınız API anahtarlarıyla yapılan tüm ödemeler doğrudan sizin İyzico üye işyeri hesabınıza yatırılır. Arada hiçbir aracı komisyon hesabı bulunmamaktadır.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* 3. Teslimat Kuralları Sekmesi */}
        {activeTab === "delivery" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-3">
              Teslimat & Sipariş Eşikleri
            </h3>

            <div className="grid sm:grid-cols-3 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="freeShippingThreshold" className="text-xs font-bold text-slate-700">Ücretsiz Teslimat Eşiği (TL)</Label>
                <Input id="freeShippingThreshold" type="number" {...register("freeShippingThreshold")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="sameDayCutoffDefault" className="text-xs font-bold text-slate-700">Aynı Gün Son Sipariş Saati</Label>
                <Input id="sameDayCutoffDefault" placeholder="17:00" {...register("sameDayCutoffDefault")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="minOrderAmount" className="text-xs font-bold text-slate-700">Minimum Sipariş Tutarı (TL)</Label>
                <Input id="minOrderAmount" type="number" {...register("minOrderAmount")} className="rounded-xl" />
              </div>
            </div>
          </div>
        )}

        {/* 4. Üst Duyuru Barı Sekmesi */}
        {activeTab === "announcement" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-sm font-bold text-slate-900">Üst Duyuru & Kampanya Barı</h3>
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="announcementActive"
                  {...register("announcementActive")}
                  className="h-4 w-4 rounded-md border-slate-300 text-primary"
                />
                <Label htmlFor="announcementActive" className="text-xs font-bold text-slate-800 cursor-pointer">
                  Duyuru Barını Göster
                </Label>
              </div>
            </div>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="announcementText" className="text-xs font-bold text-slate-700">Duyuru Metni</Label>
                <Input id="announcementText" {...register("announcementText")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="announcementUrl" className="text-xs font-bold text-slate-700">Yönlendirme Linki (İsteğe bağlı)</Label>
                <Input id="announcementUrl" {...register("announcementUrl")} placeholder="/kategori/tum-cicekler" className="rounded-xl" />
              </div>
            </div>
          </div>
        )}

        {/* 5. Sosyal Medya Sekmesi */}
        {activeTab === "social" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-3">Sosyal Medya Hesapları</h3>
            <p className="text-xs text-muted-foreground">Boş bıraktığınız sosyal medya platformları sitede gösterilmez.</p>

            <div className="grid sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label htmlFor="instagramUrl" className="text-xs font-bold text-slate-700">Instagram URL</Label>
                <Input id="instagramUrl" {...register("instagramUrl")} placeholder="https://example.com/..." className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="facebookUrl" className="text-xs font-bold text-slate-700">Facebook URL</Label>
                <Input id="facebookUrl" {...register("facebookUrl")} placeholder="https://example.com/..." className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="twitterUrl" className="text-xs font-bold text-slate-700">X (Twitter) URL</Label>
                <Input id="twitterUrl" {...register("twitterUrl")} placeholder="https://example.com/..." className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="youtubeUrl" className="text-xs font-bold text-slate-700">YouTube URL</Label>
                <Input id="youtubeUrl" {...register("youtubeUrl")} placeholder="https://youtube.com/..." className="rounded-xl" />
              </div>
            </div>
          </div>
        )}

        {/* 6. SEO Sekmesi */}
        {activeTab === "seo" && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h3 className="text-sm font-bold text-slate-900 border-b pb-3">Varsayılan SEO & Arama Motoru Ayarları</h3>

            <div className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="metaTitle" className="text-xs font-bold text-slate-700">Varsayılan Site Başlığı (Title)</Label>
                <Input id="metaTitle" {...register("metaTitle")} className="rounded-xl" />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="metaDescription" className="text-xs font-bold text-slate-700">Varsayılan Meta Açıklaması (Description)</Label>
                <Textarea id="metaDescription" {...register("metaDescription")} className="rounded-xl min-h-[80px]" />
              </div>
            </div>
          </div>
        )}

        {/* Başarı Mesajı & Kaydet Butonu */}
        <div className="flex items-center justify-between pt-2">
          {successMsg && (
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 px-3.5 py-2 rounded-xl border border-emerald-200">
              <CheckCircle className="h-4 w-4" />
              <span>{successMsg}</span>
            </div>
          )}
          <Button
            type="submit"
            size="lg"
            disabled={saving}
            className="ml-auto rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-md px-6"
          >
            {saving ? "Kaydediliyor..." : "Ayarları Kaydet ve Uygula"}
          </Button>
        </div>

      </form>
    </div>
  );
}
