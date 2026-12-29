"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ImageUploadInput } from "@/components/admin/image-upload-input";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useSubmit } from "@/hooks/use-submit";
import { updateSiteSettings, type SiteSettingsInput } from "@/lib/actions/settings";
import type { EditableSiteSettings } from "@/lib/data/settings";

type Key = keyof SiteSettingsInput & keyof EditableSiteSettings;
type FieldType = "text" | "email" | "tel" | "url" | "number" | "textarea" | "switch" | "image" | "secret";
interface FieldConfig { key: Key; label: string; type?: FieldType; hint?: string }
interface Group { id: string; title: string; sections: { title: string; text?: string; fields: FieldConfig[] }[] }

const GROUPS: Group[] = [
  {
    id: "magaza",
    title: "Mağaza",
    sections: [
      { title: "İletişim", text: "Site altında, iletişim sayfasında ve e-postalarda görünür.", fields: [
        { key: "siteName", label: "Mağaza adı" },
        { key: "companyName", label: "Şirketin bilinen adı" },
        { key: "phone", label: "Telefon", type: "tel" },
        { key: "whatsapp", label: "WhatsApp numarası", type: "tel", hint: "Boşsa WhatsApp bağlantısı görünmez." },
        { key: "email", label: "E-posta", type: "email" },
        { key: "workingHours", label: "Çalışma saatleri" },
        { key: "address", label: "Adres", type: "textarea" },
      ] },
      { title: "Yasal bilgiler", text: "Mesafeli satış sözleşmesinde, ön bilgilendirme formunda ve sitenin altında yer alır.", fields: [
        { key: "legalName", label: "Ticari unvan" },
        { key: "taxOffice", label: "Vergi dairesi" },
        { key: "taxNumber", label: "Vergi numarası" },
        { key: "mersisNo", label: "MERSİS numarası" },
        { key: "kepAddress", label: "KEP adresi" },
      ] },
    ],
  },
  {
    id: "odeme",
    title: "Ödeme",
    sections: [
      { title: "Kartla ödeme (iyzico)", text: "Anahtarları iyzico panelinde Ayarlar bölümünde bulursunuz. Kayıtlı anahtarın yalnızca son dört hanesi gösterilir.", fields: [
        { key: "iyzicoEnabled", label: "Kartla ödemeyi aç", type: "switch" },
        { key: "iyzicoTestMode", label: "Test modu", type: "switch", hint: "Açıkken gerçek para çekilmez. Yayına çıkarken kapatın." },
        { key: "iyzicoApiKey", label: "API anahtarı", type: "secret" },
        { key: "iyzicoSecretKey", label: "Gizli anahtar", type: "secret" },
        { key: "iyzicoBaseUrl", label: "Canlı API adresi", type: "url", hint: "Canlı ortam için https://api.iyzipay.com" },
      ] },
      { title: "Havale / EFT", fields: [
        { key: "bankTransferEnabled", label: "Havaleyi aç", type: "switch", hint: "Ödeme hesabınıza geçince siparişi panelden onaylarsınız." },
        { key: "bankTransferInfo", label: "Hesap bilgileri", type: "textarea", hint: "Banka, hesap sahibi ve IBAN. Siparişten sonra müşteriye gösterilir." },
      ] },
      { title: "Sipariş kuralları", fields: [
        { key: "guestCheckoutEnabled", label: "Üye olmadan sipariş verilebilsin", type: "switch" },
        { key: "minOrderAmount", label: "En düşük sipariş tutarı (TL)", type: "number", hint: "0 yazarsanız alt limit olmaz." },
        { key: "freeShippingThreshold", label: "Ücretsiz teslimat sınırı (TL)", type: "number", hint: "0 yazarsanız ücretsiz teslimat kapanır." },
      ] },
    ],
  },
  {
    id: "gorunum",
    title: "Görünüm",
    sections: [
      { title: "Logo", text: "Logo yüklemezseniz mağaza adı yazıyla görünür.", fields: [
        { key: "logoUrl", label: "Logo", type: "image" },
        { key: "mobileLogoUrl", label: "Mobil logo", type: "image" },
        { key: "footerLogoUrl", label: "Alt bölüm logosu", type: "image" },
        { key: "faviconUrl", label: "Sekme simgesi", type: "image" },
      ] },
      { title: "Üst duyuru", fields: [
        { key: "announcementActive", label: "Duyuruyu göster", type: "switch" },
        { key: "announcementText", label: "Duyuru metni" },
        { key: "announcementUrl", label: "Tıklanınca açılacak sayfa", hint: "Örneğin /indirimdekiler" },
      ] },
      { title: "Site altı", fields: [
        { key: "footerAboutText", label: "Kısa tanıtım", type: "textarea" },
        { key: "footerCopyrightText", label: "Telif metni" },
        { key: "footerPaymentMethodsText", label: "Ödeme yöntemleri metni" },
        { key: "footerSecurityText", label: "Güvenlik metni" },
      ] },
    ],
  },
  {
    id: "pazarlama",
    title: "Pazarlama ve arama",
    sections: [
      { title: "Kuponlar", text: "Kodu önce Kuponlar sayfasında oluşturun.", fields: [
        { key: "newsletterCouponCode", label: "Listeye katılana gösterilecek kupon" },
        { key: "reminderCouponCode", label: "Özel gün hatırlatmasına eklenecek kupon" },
      ] },
      { title: "Sosyal medya", fields: [
        { key: "instagramUrl", label: "Instagram", type: "url" },
        { key: "facebookUrl", label: "Facebook", type: "url" },
        { key: "tiktokUrl", label: "TikTok", type: "url" },
        { key: "youtubeUrl", label: "YouTube", type: "url" },
        { key: "twitterUrl", label: "X", type: "url" },
      ] },
      { title: "Google ve paylaşımlar", fields: [
        { key: "metaTitle", label: "Ana sayfa başlığı", hint: "En fazla 60 karakter iyi görünür." },
        { key: "metaDescription", label: "Ana sayfa açıklaması", type: "textarea", hint: "En fazla 160 karakter iyi görünür." },
        { key: "ogImageUrl", label: "Paylaşım görseli", type: "image", hint: "1200 × 630 piksel." },
      ] },
    ],
  },
];

export function SettingsForm({ settings, canEdit }: { settings: EditableSiteSettings; canEdit: boolean }) {
  const router = useRouter();
  const [groupId, setGroupId] = useState(GROUPS[0].id);
  const [values, setValues] = useState(settings);
  const [dirty, setDirty] = useState<Key[]>([]);
  const { pending, result, setResult, submit } = useSubmit();
  const group = GROUPS.find((item) => item.id === groupId)!;

  const set = (key: Key, value: string | number | boolean) => {
    setValues((current) => ({ ...current, [key]: value }));
    setDirty((current) => (current.includes(key) ? current : [...current, key]));
    setResult(null);
  };
  // Yalnızca değiştirilen alanlar gönderilir; iki yönetici birbirinin ayarını ezmez
  const save = () => updateSiteSettings(Object.fromEntries(dirty.map((key) => [key, values[key]])) as SiteSettingsInput);

  return (
    <form onSubmit={submit(save, () => { setDirty([]); router.refresh(); })}>
      <div role="tablist" aria-label="Ayar grupları" className="no-scrollbar mb-6 flex gap-1 overflow-x-auto border-b border-border">
        {GROUPS.map((item) => (
          <button key={item.id} type="button" role="tab" aria-selected={item.id === groupId} onClick={() => setGroupId(item.id)} className="-mb-px whitespace-nowrap border-b-2 border-transparent px-4 py-3 font-medium text-muted-foreground hover:text-foreground aria-selected:border-primary aria-selected:text-primary">{item.title}</button>
        ))}
      </div>
      <fieldset disabled={!canEdit} className="space-y-6">
        {group.sections.map((section) => (
          <section key={section.title} className="grid gap-5 rounded-xl border border-border bg-white p-6 lg:grid-cols-[16rem_1fr] lg:gap-10">
            <div><h2 className="font-heading text-xl font-semibold">{section.title}</h2>{section.text && <p className="mt-1 text-muted-foreground">{section.text}</p>}</div>
            <div className="space-y-5">
              {section.fields.map((config) => <SettingInput key={config.key} config={config} value={values[config.key]} onChange={(value) => set(config.key, value)} />)}
            </div>
          </section>
        ))}
      </fieldset>
      {canEdit && (
        <div className="sticky bottom-0 mt-6 flex items-center gap-4 border-t border-border bg-secondary py-4">
          <Button type="submit" size="lg" disabled={pending || dirty.length === 0}>{pending ? "Kaydediliyor" : "Ayarları kaydet"}</Button>
          {result ? <FormMessage result={result} success="Ayarlar kaydedildi." /> : dirty.length > 0 && <p className="text-muted-foreground">Kaydedilmemiş değişiklik var.</p>}
        </div>
      )}
    </form>
  );
}

function SettingInput({ config: { key, label, type = "text", hint }, value, onChange }: { config: FieldConfig; value: unknown; onChange: (value: string | number | boolean) => void }) {
  if (type === "switch") {
    return (
      <div className="flex items-start justify-between gap-6">
        <label htmlFor={key}><span className="block font-medium">{label}</span>{hint && <span className="text-sm text-muted-foreground">{hint}</span>}</label>
        <Switch id={key} checked={Boolean(value)} onCheckedChange={onChange} />
      </div>
    );
  }
  const text = value === null || value === undefined ? "" : String(value);
  if (type === "image") return <ImageUploadInput label={label} helpText={hint} value={text} onChange={onChange} />;
  return (
    <Field label={label} htmlFor={key} hint={hint}>
      {type === "textarea"
        ? <Textarea id={key} value={text} onChange={(event) => onChange(event.target.value)} />
        : <Input
            id={key}
            type={type === "secret" ? "text" : type}
            autoComplete="off"
            min={type === "number" ? 0 : undefined}
            step={type === "number" ? "0.01" : undefined}
            value={text}
            // Maskeli anahtarın üzerine yazılmaz; tıklanınca yenisi için boşalır
            onFocus={type === "secret" && text.includes("•") ? () => onChange("") : undefined}
            onChange={(event) => onChange(event.target.value)}
          />}
    </Field>
  );
}
