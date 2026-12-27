"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/format";
import { useCartStore, useCartTotal } from "@/store/cart-store";
import { createOrder } from "@/lib/actions/checkout";
import { applyCoupon } from "@/lib/actions/coupon";
import { IyzicoCheckoutForm } from "@/components/checkout/iyzico-checkout-form";
import { CardMessageTemplates } from "@/components/product/card-message-templates";
import { TURKEY_PROVINCES } from "@/lib/data/turkey-locations";
import {
  WarningCircle,
  Tag,
  ShieldCheck,
  EyeSlash,
  Gift,
  User,
  Truck,
  CreditCard,
  ChatText,
  CheckCircle,
} from "@phosphor-icons/react/ssr";

interface DeliveryZoneData {
  id: string;
  name: string;
  districts: string[];
  fee: number;
  sameDayCutoffTime: string;
}

interface DeliverySlotItem {
  value: string;
  label: string;
}

const DEFAULT_TIME_SLOTS: DeliverySlotItem[] = [
  { value: "09:00-12:00", label: "09:00 - 12:00 (Sabah Teslimatı)" },
  { value: "12:00-15:00", label: "12:00 - 15:00 (Öğle Teslimatı)" },
  { value: "15:00-18:00", label: "15:00 - 18:00 (Öğleden Sonra)" },
  { value: "18:00-21:00", label: "18:00 - 21:00 (Akşam Teslimatı)" },
];

const RIBBON_COLORS = [
  { name: "Zümrüt Yeşili", color: "bg-emerald-700" },
  { name: "Kırmızı Kadife", color: "bg-rose-700" },
  { name: "Pudra Pembesi", color: "bg-pink-300" },
  { name: "Asil Beyaz", color: "bg-slate-200" },
  { name: "Altın Sarısı", color: "bg-amber-400" },
];

const formSchema = z.object({
  // Gönderici Bilgileri
  senderName: z.string().min(2, "Gönderen ad soyad girin"),
  senderPhone: z.string().min(10, "Geçerli bir gönderen telefonu girin"),
  senderEmail: z.string().email("Geçerli bir e-posta girin").optional().or(z.literal("")),
  // Alıcı Bilgileri
  recipientName: z.string().min(2, "Alıcı ad soyad girin"),
  recipientPhone: z.string().min(10, "Geçerli bir alıcı telefonu girin"),
  city: z.string().min(2, "Şehir seçin"),
  district: z.string().min(1, "İlçe seçin"),
  neighborhood: z.string().optional(),
  addressLine: z.string().min(5, "Açık adres girin"),
  postalCode: z.string().optional(),
  // Teslimat Zamanı & Özel İstekler
  deliveryDate: z.string().min(1, "Teslimat tarihi seçin"),
  deliveryTimeSlot: z.string().min(1, "Teslimat saati seçin"),
  cardMessage: z.string().max(300, "Kart notu en fazla 300 karakter olabilir").optional(),
  isAnonymous: z.boolean().optional(),
  // Ödeme / TC Kimlik
  identityNumber: z
    .string()
    .optional()
    .refine((v) => !v || /^\d{11}$/.test(v), "11 haneli T.C. Kimlik No girin"),
  email: z.string().email("Geçerli bir fatura e-postası girin").optional().or(z.literal("")),
});

type FormValues = z.infer<typeof formSchema>;

export function CheckoutForm({
  zones,
  deliverySlots,
  iyzicoEnabled,
}: {
  zones: DeliveryZoneData[];
  deliverySlots?: DeliverySlotItem[];
  iyzicoEnabled: boolean;
}) {
  const router = useRouter();
  const items = useCartStore((s) => s.items);
  const clearCart = useCartStore((s) => s.clear);
  const subtotal = useCartTotal();
  
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentFormContent, setPaymentFormContent] = useState<string | null>(null);
  const [selectedRibbon, setSelectedRibbon] = useState("Zümrüt Yeşili");
  
  // Kupon Kodu Mantığı
  const [couponCode, setCouponCode] = useState("");
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null);

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);

  const timeSlots = deliverySlots && deliverySlots.length > 0 ? deliverySlots : DEFAULT_TIME_SLOTS;

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      city: "İstanbul",
      district: "",
      cardMessage: items[0]?.customMessage ?? "",
      deliveryDate: todayStr,
      isAnonymous: false,
    },
  });

  const selectedCity = watch("city") || "İstanbul";
  const selectedDistrict = watch("district") || "";
  const cardMessageValue = watch("cardMessage") || "";

  // Seçili ilin ilçeleri
  const currentCityLocations = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.name === selectedCity) || TURKEY_PROVINCES[0],
    [selectedCity]
  );

  // İlçe eşleşmesi
  const matchedZone = useMemo(() => {
    if (!selectedDistrict) return null;
    const fullTarget = `${selectedCity} - ${selectedDistrict}`.toLowerCase();
    const simpleTarget = selectedDistrict.toLowerCase();

    return zones.find((z) =>
      z.districts.some((d) => {
        const lowerD = d.toLowerCase();
        return lowerD === fullTarget || lowerD === simpleTarget;
      })
    );
  }, [zones, selectedCity, selectedDistrict]);

  const isDistrictServiced = !selectedDistrict || !!matchedZone || zones.length === 0;

  // 1500 TL üzeri teslimat ücretsiz
  const rawDeliveryFee = matchedZone ? matchedZone.fee : 0;
  const deliveryFee = subtotal >= 1500 ? 0 : rawDeliveryFee;
  const total = Math.max(0, subtotal + deliveryFee - discountAmount);

  const [couponLoading, setCouponLoading] = useState(false);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponCode.trim().toUpperCase();
    if (!code) return;

    setCouponLoading(true);
    const res = await applyCoupon(
      code,
      subtotal,
      items.map((i) => ({ variantId: i.variantId, quantity: i.quantity }))
    );
    setCouponLoading(false);

    if (res.success && res.discount !== undefined) {
      setDiscountAmount(res.discount);
      setAppliedCoupon(
        res.type === "PERCENT"
          ? `${res.couponCode} (%${res.value} İndirim)`
          : `${res.couponCode} (${res.value} TL İndirim)`
      );
    } else {
      setCouponError(res.error || "Geçersiz veya süresi dolmuş kupon kodu.");
      setDiscountAmount(0);
      setAppliedCoupon(null);
    }
  };

  const onSubmit = async (values: FormValues) => {
    setSubmitError(null);

    if (!matchedZone && zones.length > 0) {
      setSubmitError(
        `Üzgünüz, seçtiğiniz "${values.city} / ${values.district}" ilçesine şu anda teslimat hizmetimiz bulunmamaktadır. Lütfen teslimat bölgelerimizdeki bir ilçeyi seçiniz.`
      );
      return;
    }

    if (iyzicoEnabled && !values.identityNumber) {
      setSubmitError("Ödeme için 11 haneli T.C. Kimlik No alanı zorunludur.");
      return;
    }

    setIsSubmitting(true);
    const result = await createOrder({
      items: items.map((i) => ({
        variantId: i.variantId,
        quantity: i.quantity,
        customMessage: i.customMessage,
      })),
      ...values,
      ribbonColor: selectedRibbon,
      couponCode: appliedCoupon ? couponCode.trim().toUpperCase() : undefined,
      email: values.email || values.senderEmail || undefined,
    });
    setIsSubmitting(false);

    if (!result.success) {
      setSubmitError(result.error ?? "Sipariş oluşturulamadı, lütfen tekrar deneyin.");
      return;
    }

    clearCart();

    if (result.paymentFormContent) {
      setPaymentFormContent(result.paymentFormContent);
      return;
    }

    router.push(`/checkout/tesekkurler?siparis=${result.orderNumber}`);
  };

  if (paymentFormContent) {
    return (
      <div className="flex flex-col gap-4">
        <h2 className="font-heading text-lg font-bold text-slate-900">İyzico Güvenli Ödeme Ekranı</h2>
        <IyzicoCheckoutForm content={paymentFormContent} />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-200 py-16 text-center text-muted-foreground bg-white">
        Sepetiniz boş. Ödeme adımına geçmek için lütfen önce çiçek seçimi yapın.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="grid gap-8 lg:grid-cols-[1fr_360px]"
    >
      <div className="flex flex-col gap-6">
        
        {/* 1. Gönderen (Sipariş Veren) Bilgileri */}
        <fieldset className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
          <legend className="mb-2 font-heading text-base font-bold text-slate-900 flex items-center gap-2">
            <User className="h-5 w-5 text-emerald-700" />
            <span>1. Sipariş Veren (Gönderici) Bilgileri</span>
          </legend>
          
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="senderName" className="text-xs font-bold text-slate-700">
                Adınız ve Soyadınız
              </Label>
              <Input id="senderName" placeholder="Örnek Kişi" {...register("senderName")} className="mt-1.5 rounded-xl text-xs" />
              {errors.senderName && (
                <p className="mt-1 text-xs text-destructive">{errors.senderName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="senderPhone" className="text-xs font-bold text-slate-700">
                Telefon Numaranız
              </Label>
              <Input
                id="senderPhone"
                type="tel"
                placeholder="05XX XXX XX XX"
                {...register("senderPhone")}
                className="mt-1.5 rounded-xl text-xs"
              />
              {errors.senderPhone && (
                <p className="mt-1 text-xs text-destructive">{errors.senderPhone.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="senderEmail" className="text-xs font-bold text-slate-700">
                E-Posta Adresiniz (Bilgilendirme için)
              </Label>
              <Input
                id="senderEmail"
                type="email"
                placeholder="hello@example.com"
                {...register("senderEmail")}
                className="mt-1.5 rounded-xl text-xs"
              />
              {errors.senderEmail && (
                <p className="mt-1 text-xs text-destructive">{errors.senderEmail.message}</p>
              )}
            </div>
          </div>
        </fieldset>

        {/* 2. Alıcı & Teslimat Adresi */}
        <fieldset className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
          <legend className="mb-2 font-heading text-base font-bold text-slate-900 flex items-center gap-2">
            <Truck className="h-5 w-5 text-emerald-700" />
            <span>2. Çiçeği Teslim Alacak Kişi & Adres</span>
          </legend>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="recipientName" className="text-xs font-bold text-slate-700">
                Alıcının Adı ve Soyadı
              </Label>
              <Input id="recipientName" placeholder="Örnek Kişi" {...register("recipientName")} className="mt-1.5 rounded-xl text-xs" />
              {errors.recipientName && (
                <p className="mt-1 text-xs text-destructive">{errors.recipientName.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="recipientPhone" className="text-xs font-bold text-slate-700">
                Alıcının Telefon Numarası
              </Label>
              <Input
                id="recipientPhone"
                type="tel"
                placeholder="05XX XXX XX XX"
                {...register("recipientPhone")}
                className="mt-1.5 rounded-xl text-xs"
              />
              {errors.recipientPhone && (
                <p className="mt-1 text-xs text-destructive">{errors.recipientPhone.message}</p>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="city" className="text-xs font-bold text-slate-700">İl (Şehir)</Label>
              <select
                id="city"
                {...register("city")}
                onChange={(e) => {
                  setValue("city", e.target.value);
                  setValue("district", ""); // Şehir değiştiğinde ilçeyi sıfırla
                }}
                className="mt-1.5 flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium"
              >
                {TURKEY_PROVINCES.map((p) => (
                  <option key={p.plate} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
              {errors.city && (
                <p className="mt-1 text-xs text-destructive">{errors.city.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="district" className="text-xs font-bold text-slate-700">İlçe</Label>
              <select
                id="district"
                {...register("district")}
                className="mt-1.5 flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium"
              >
                <option value="" disabled>
                  {selectedCity} ilçesi seçin...
                </option>
                {currentCityLocations.districts.map((d) => {
                  const fullTarget = `${selectedCity} - ${d}`.toLowerCase();
                  const simpleTarget = d.toLowerCase();
                  const zone = zones.find((z) =>
                    z.districts.some((zd) => {
                      const lzd = zd.toLowerCase();
                      return lzd === fullTarget || lzd === simpleTarget;
                    })
                  );

                  return (
                    <option key={d} value={d}>
                      {d} {zone ? (subtotal >= 1500 || zone.fee === 0 ? "— Ücretsiz Teslimat" : `— +${formatCurrency(zone.fee)}`) : "(Teslimat Dışı)"}
                    </option>
                  );
                })}
              </select>
              {errors.district && (
                <p className="mt-1 text-xs text-destructive">{errors.district.message}</p>
              )}
            </div>
          </div>

          {/* Bölge Eşleşme & Teslimat Durumu Göstergesi */}
          {selectedDistrict && (
            matchedZone ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" weight="fill" />
                  <span>
                    <strong>{matchedZone.name}</strong> teslimat bölgesindesiniz.
                  </span>
                </div>
                <span className="font-bold text-emerald-800">
                  {subtotal >= 1500 || matchedZone.fee === 0
                    ? "Ücretsiz Teslimat"
                    : `Kurye: ${formatCurrency(matchedZone.fee)}`}
                </span>
              </div>
            ) : (
              <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs text-rose-900 flex items-start gap-2.5">
                <WarningCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" weight="fill" />
                <div className="leading-relaxed">
                  <strong>Teslimat Yapılamıyor:</strong> Üzgünüz, seçtiğiniz <strong>{selectedCity} / {selectedDistrict}</strong> bölgesine şu anda çiçek gönderim hizmetimiz bulunmamaktadır. Lütfen teslimat bölgelerimizdeki bir ilçeyi seçiniz.
                </div>
              </div>
            )
          )}

          <div>
            <Label htmlFor="addressLine" className="text-xs font-bold text-slate-700">
              Açık Adres (Sokak, Bina No, Daire, Varsa İş Yeri / Hastane / Kat Bilgisi)
            </Label>
            <Textarea
              id="addressLine"
              placeholder="Kuryemizin çiçeği özenle ulaştırması için detaylı adres girin..."
              {...register("addressLine")}
              className="mt-1.5 rounded-xl min-h-[70px] text-xs"
            />
            {errors.addressLine && (
              <p className="mt-1 text-xs text-destructive">{errors.addressLine.message}</p>
            )}
          </div>
        </fieldset>

        {/* 3. Teslimat Zamanı, Hediye Kartı ve Tercihler */}
        <fieldset className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
          <legend className="mb-2 font-heading text-base font-bold text-slate-900 flex items-center gap-2">
            <Gift className="h-5 w-5 text-emerald-700" />
            <span>3. Teslimat Zamanı & Hediye Notu</span>
          </legend>
          
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="deliveryDate" className="text-xs font-bold text-slate-700">
                Teslimat Tarihi
              </Label>
              <Input
                id="deliveryDate"
                type="date"
                min={todayStr}
                {...register("deliveryDate")}
                className="mt-1.5 rounded-xl text-xs font-medium"
              />
              {errors.deliveryDate && (
                <p className="mt-1 text-xs text-destructive">{errors.deliveryDate.message}</p>
              )}
            </div>
            <div>
              <Label htmlFor="deliveryTimeSlot" className="text-xs font-bold text-slate-700">
                Teslimat Saat Dilimi
              </Label>
              <select
                id="deliveryTimeSlot"
                {...register("deliveryTimeSlot")}
                className="mt-1.5 flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-xs font-medium"
                defaultValue=""
              >
                <option value="" disabled>
                  Saat dilimi seçin
                </option>
                {timeSlots.map((slot) => (
                  <option key={slot.value} value={slot.value}>
                    {slot.label}
                  </option>
                ))}
              </select>
              {errors.deliveryTimeSlot && (
                <p className="mt-1 text-xs text-destructive">
                  {errors.deliveryTimeSlot.message}
                </p>
              )}
            </div>
          </div>

          {/* Hediye Kart Notu */}
          <div className="space-y-1.5 pt-2">
            <div className="flex items-center justify-between">
              <Label htmlFor="cardMessage" className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <ChatText className="h-4 w-4 text-emerald-700" />
                <span>Hediye Kartı Notunuz (Ücretsiz)</span>
              </Label>
              <CardMessageTemplates onSelectMessage={(msg) => setValue("cardMessage", msg)} />
            </div>
            <Textarea
              id="cardMessage"
              placeholder="Çiçeğin yanına eklenecek zarif tebrik veya sevgi mesajınızı yazın..."
              {...register("cardMessage")}
              className="rounded-xl min-h-[70px] text-xs"
            />
            <div className="flex justify-end text-[10px] text-muted-foreground">
              <span>{cardMessageValue.length}/300 karakter</span>
            </div>
          </div>

          {/* Kurdele Rengi Seçimi */}
          <div className="pt-2">
            <Label className="text-xs font-bold text-slate-700">Hediye Kurdele Tercihi</Label>
            <div className="flex flex-wrap gap-2 mt-2">
              {RIBBON_COLORS.map((r) => (
                <button
                  key={r.name}
                  type="button"
                  onClick={() => setSelectedRibbon(r.name)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-bold transition-all ${
                    selectedRibbon === r.name
                      ? "border-slate-900 bg-slate-900 text-white shadow-2xs"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <span className={`h-2.5 w-2.5 rounded-full ${r.color} shrink-0`} />
                  <span>{r.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Gizli / İsimsiz Gönderim Checkbox */}
          <div className="mt-2 p-3.5 rounded-xl bg-slate-50 border border-slate-200 flex items-start gap-3">
            <input
              type="checkbox"
              id="isAnonymous"
              {...register("isAnonymous")}
              className="mt-0.5 h-4 w-4 rounded-md border-slate-300 text-primary"
            />
            <div>
              <label htmlFor="isAnonymous" className="text-xs font-bold text-slate-900 cursor-pointer flex items-center gap-1.5">
                <EyeSlash className="h-4 w-4 text-slate-700" />
                <span>İsimsiz / Gizli Gönderim Yap</span>
              </label>
              <p className="text-[11px] text-muted-foreground mt-0.5">
                İşaretlerseniz, hediye kartında ve teslimat esnasında gönderici isminiz alıcı ile kesinlikle paylaşılmaz.
              </p>
            </div>
          </div>
        </fieldset>

        {/* 4. Ödeme / Doğrulama Bilgileri */}
        {iyzicoEnabled ? (
          <fieldset className="flex flex-col gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-2xs">
            <legend className="mb-2 font-heading text-base font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="h-5 w-5 text-emerald-700" />
              <span>4. Güvenli Ödeme Doğrulama</span>
            </legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <Label htmlFor="identityNumber" className="text-xs font-bold text-slate-700">
                  T.C. Kimlik No (BDDK/İyzico Zorunlu)
                </Label>
                <Input
                  id="identityNumber"
                  inputMode="numeric"
                  maxLength={11}
                  required
                  placeholder="11 Haneli T.C. Kimlik No"
                  {...register("identityNumber")}
                  className="mt-1.5 rounded-xl text-xs font-mono"
                />
                {errors.identityNumber && (
                  <p className="mt-1 text-xs text-destructive">
                    {errors.identityNumber.message}
                  </p>
                )}
              </div>
              <div>
                <Label htmlFor="email" className="text-xs font-bold text-slate-700">
                  Fatura E-posta Adresi
                </Label>
                <Input id="email" type="email" placeholder="hello@example.com" {...register("email")} className="mt-1.5 rounded-xl text-xs" />
                {errors.email && (
                  <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>
                )}
              </div>
            </div>
          </fieldset>
        ) : (
          <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 text-xs text-slate-700 font-medium flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-emerald-700 shrink-0" />
            <span>Siparişiniz test modunda kaydedilecek ve kurye ataması yapılacaktır.</span>
          </div>
        )}
      </div>

      {/* Sipariş Özeti Sağ Kolonu */}
      <div className="h-fit rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
        <h2 className="font-heading text-base font-bold text-slate-900 border-b pb-3">Sipariş Özeti</h2>
        
        {/* Ürün Listesi */}
        <ul className="flex flex-col gap-2.5 text-xs">
          {items.map((item) => (
            <li key={item.variantId} className="flex justify-between gap-2 pb-2 border-b border-slate-100">
              <span className="text-slate-700 font-medium">
                {item.productName} ({item.variantLabel}) × {item.quantity}
              </span>
              <span className="shrink-0 font-bold text-slate-900 tabular-nums">
                {formatCurrency(item.price * item.quantity)}
              </span>
            </li>
          ))}
        </ul>

        {/* Kupon Kodu Kutusu */}
        <div className="pt-1">
          <Label className="text-xs font-bold text-slate-700 flex items-center gap-1 mb-1.5">
            <Tag className="h-3.5 w-3.5 text-emerald-700" />
            <span>İndirim Kuponu</span>
          </Label>
          <div className="flex gap-2">
            <Input
              type="text"
              placeholder="Kod (Örn: BAHAR10)"
              value={couponCode}
              onChange={(e) => setCouponCode(e.target.value)}
              className="h-9 text-xs uppercase rounded-xl"
            />
            <Button
              type="button"
              onClick={handleApplyCoupon}
              size="sm"
              className="h-9 px-4 rounded-xl text-xs font-bold bg-slate-900 text-white hover:bg-slate-800"
            >
              Uygula
            </Button>
          </div>
          {appliedCoupon && (
            <p className="text-[11px] font-bold text-emerald-700 mt-1.5">
              ✓ {appliedCoupon} uygulandı!
            </p>
          )}
          {couponError && (
            <p className="text-[11px] font-bold text-destructive mt-1.5">
              {couponError}
            </p>
          )}
        </div>

        {/* Hesaplama */}
        <div className="flex flex-col gap-2 text-xs pt-2 border-t border-slate-100">
          <div className="flex justify-between text-slate-600">
            <span>Ara Toplam</span>
            <span className="font-semibold tabular-nums">{formatCurrency(subtotal)}</span>
          </div>
          <div className="flex justify-between text-slate-600">
            <span>Teslimat Ücreti</span>
            <span className="font-semibold tabular-nums">
              {deliveryFee === 0 ? (
                <strong className="text-emerald-700">Ücretsiz</strong>
              ) : (
                formatCurrency(deliveryFee)
              )}
            </span>
          </div>
          {discountAmount > 0 && (
            <div className="flex justify-between text-rose-600 font-bold">
              <span>Kupon İndirimi</span>
              <span className="tabular-nums">-{formatCurrency(discountAmount)}</span>
            </div>
          )}
        </div>

        {/* Genel Toplam */}
        <div className="pt-3 border-t border-slate-200 flex justify-between items-baseline">
          <span className="text-sm font-bold text-slate-900">Ödenecek Tutar</span>
          <span className="text-2xl font-black text-slate-900 tabular-nums">
            {formatCurrency(total)}
          </span>
        </div>

        {submitError && (
          <div className="flex items-start gap-2 rounded-xl bg-destructive/10 p-3 text-xs text-destructive font-medium">
            <WarningCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{submitError}</span>
          </div>
        )}

        <Button
          type="submit"
          size="lg"
          className="w-full h-12 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs shadow-xs"
          disabled={isSubmitting}
        >
          {isSubmitting ? "Sipariş Kaydediliyor..." : `Siparişi Onayla • ${formatCurrency(total)}`}
        </Button>
      </div>
    </form>
  );
}


