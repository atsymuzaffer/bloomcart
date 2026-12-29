"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { IyzicoCheckoutForm } from "@/components/checkout/iyzico-checkout-form";
import { OrderSummary } from "@/components/checkout/order-summary";
import { PreInformation } from "@/components/checkout/pre-information";
import { EmptyCart } from "@/components/cart/cart-sheet";
import { DistrictSelect } from "@/components/shared/district-select";
import { useStoreConfig } from "@/components/shared/store-provider";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMounted } from "@/hooks/use-mounted";
import { createOrder, getCartQuote, getFullSlotIds, type CartQuote } from "@/lib/actions/checkout";
import { MAX_DELIVERY_DAYS_AHEAD, addDays, dayToDate, storeToday } from "@/lib/commerce/dates";
import type { PaymentMethod } from "@/lib/commerce/payment-methods";
import { checkDeliveryTime, findZone } from "@/lib/commerce/pricing";
import { formatCurrency, formatDeliveryDay } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useCartStore } from "@/store/cart-store";
import { useUIStore } from "@/store/ui-store";

interface Slot { id: string; name: string; startTime: string; endTime: string }
interface Template { category: string; title: string; message: string }
interface SavedAddress { id: string; title: string; fullName: string; phone: string; city: string; district: string; neighborhood: string; addressLine: string }

const DRAFT_KEY = "checkout-draft";
const CARD_LIMIT = 300;
const RIBBONS = ["Çiçekçinin seçimi", "Yeşil", "Pembe", "Kırmızı", "Beyaz", "Krem"];
const METHOD_TEXT: Record<PaymentMethod, { title: string; text: string }> = {
  IYZICO: { title: "Kredi veya banka kartı", text: "Kart bilgilerinizi bir sonraki adımda iyzico'nun güvenli formuna girersiniz." },
  BANK_TRANSFER: { title: "Havale / EFT", text: "Hesap bilgilerini siparişten sonra gösteririz. Ödemeniz ulaşınca hazırlığa başlarız." },
  TEST: { title: "Deneme siparişi", text: "Mağazada henüz ödeme yöntemi açılmadı. Sipariş kaydedilir, ödeme alınmaz." },
};

const emptyForm = {
  recipientName: "", recipientPhone: "", neighborhood: "", addressLine: "",
  deliveryDate: "", deliverySlotId: "", isAnonymous: false, ribbonColor: RIBBONS[0],
  senderName: "", senderPhone: "", email: "",
  billingType: "INDIVIDUAL" as "INDIVIDUAL" | "CORPORATE",
  companyName: "", taxOffice: "", taxNumber: "", billingAddress: "",
  saveAddress: false, couponCode: "",
};
type FormState = typeof emptyForm;

function readDraft(): Partial<FormState> {
  try {
    return JSON.parse(sessionStorage.getItem(DRAFT_KEY) ?? "{}");
  } catch {
    return {};
  }
}

interface CheckoutFormProps {
  slots: Slot[];
  templates: Template[];
  paymentMethods: PaymentMethod[];
  customer: { name: string; phone: string; email: string } | null;
  addresses: SavedAddress[];
  paymentError: string | null;
  seller: { name: string; address: string; phone: string; email: string };
}

export function CheckoutForm(props: CheckoutFormProps) {
  const mounted = useMounted();
  const hasItems = useCartStore((s) => s.items.length > 0);
  // Sepet ve taslak tarayıcıda durduğu için form ancak ilk çizimden sonra kurulur
  if (!mounted) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!hasItems) return <EmptyCart />;
  return <CheckoutFields {...props} />;
}

function CheckoutFields({ slots, templates, paymentMethods, customer, addresses, paymentError, seller }: CheckoutFormProps) {
  const router = useRouter();
  const { zones } = useStoreConfig();
  const items = useCartStore((s) => s.items);
  const city = useUIStore((s) => s.city);
  const district = useUIStore((s) => s.district);
  const setDeliveryLocation = useUIStore((s) => s.setDeliveryLocation);
  const cardMessage = useUIStore((s) => s.cardMessage);
  const setCardMessage = useUIStore((s) => s.setCardMessage);

  const [form, setForm] = useState<FormState>(() => {
    const draft = readDraft();
    // Dünden kalan taslağın tarihi geçmiş olabilir
    if (draft.deliveryDate && draft.deliveryDate < storeToday()) draft.deliveryDate = "";
    return {
      ...emptyForm,
      senderName: customer?.name ?? "",
      senderPhone: customer?.phone ?? "",
      email: customer?.email ?? "",
      ...draft,
    };
  });
  const [identityNumber, setIdentityNumber] = useState("");
  const [paymentMethod, setPaymentMethod] = useState(paymentMethods[0]);
  const [agreed, setAgreed] = useState(false);
  const [quote, setQuote] = useState<CartQuote | null>(null);
  const [fullSlots, setFullSlots] = useState<{ day: string; ids: string[] }>({ day: "", ids: [] });
  const [error, setError] = useState<{ message: string; field?: string } | null>(paymentError ? { message: paymentError } : null);
  const [paymentForm, setPaymentForm] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const top = useRef<HTMLDivElement>(null);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (error?.field === key) setError(null);
  };
  const fieldError = (name: string) => (error?.field === name ? error.message : null);
  const text = (name: keyof FormState & string) => ({
    id: name,
    name,
    value: form[name] as string,
    onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => set(name, event.target.value as never),
    "aria-invalid": error?.field === name || undefined,
    "aria-describedby": error?.field === name ? `${name}-hata` : undefined,
  });

  // T.C. kimlik numarası bilerek taslağa yazılmaz
  useEffect(() => {
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(form));
    } catch {
      // Depolama kapalıysa yalnızca taslak saklanmaz
    }
  }, [form]);

  const cartKey = JSON.stringify(items.map(({ variantId, quantity }) => ({ variantId, quantity })));
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      const result = await getCartQuote({
        items: JSON.parse(cartKey),
        city: city || undefined,
        district: district || undefined,
        couponCode: form.couponCode || undefined,
      }).catch(() => null);
      if (active) setQuote(result);
    }, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [cartKey, city, district, form.couponCode]);

  useEffect(() => {
    if (!form.deliveryDate) return;
    let active = true;
    getFullSlotIds(form.deliveryDate)
      .then((ids) => active && setFullSlots({ day: form.deliveryDate, ids }))
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [form.deliveryDate]);

  const zone = findZone(zones, city, district);
  const today = storeToday();
  const days = useMemo(() => [0, 1, 2, 3, 4].map((offset) => addDays(today, offset)), [today]);
  const slotProblem = (day: string, slot: Slot) =>
    fullSlots.day === day && fullSlots.ids.includes(slot.id) ? "Dolu" : checkDeliveryTime(day, slot, zone?.sameDayCutoffTime ?? null) ? "Geçti" : null;
  const isDayOpen = (day: string) => slots.some((slot) => !checkDeliveryTime(day, slot, zone?.sameDayCutoffTime ?? null));

  const applyAddress = (address: SavedAddress) => {
    setDeliveryLocation(address.city, address.district);
    setForm((current) => ({
      ...current,
      recipientName: address.fullName,
      recipientPhone: address.phone,
      neighborhood: address.neighborhood,
      addressLine: address.addressLine,
      saveAddress: false,
    }));
  };

  const submit = () => {
    setError(null);
    if (!agreed) {
      setError({ message: "Devam etmek için sözleşmeleri onaylayın.", field: "agreementAccepted" });
      return;
    }
    startTransition(async () => {
      const result = await createOrder({
        ...form,
        items: items.map(({ variantId, quantity, customMessage }) => ({ variantId, quantity, customMessage })),
        city,
        district,
        cardMessage,
        couponCode: form.couponCode || undefined,
        ribbonColor: form.ribbonColor === RIBBONS[0] ? undefined : form.ribbonColor,
        paymentMethod,
        identityNumber: paymentMethod === "IYZICO" ? identityNumber : undefined,
        agreementAccepted: true,
      }).catch(() => ({ success: false, error: "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin." }) as Awaited<ReturnType<typeof createOrder>>);

      if (!result.success) {
        setError({ message: result.error ?? "Sipariş oluşturulamadı.", field: result.field });
        const target = result.field && document.getElementById(result.field);
        if (target) target.focus();
        else top.current?.scrollIntoView({ block: "center" });
        return;
      }
      if (result.paymentFormContent) {
        setPaymentForm(result.paymentFormContent);
        window.scrollTo({ top: 0 });
        return;
      }
      router.push(`/checkout/tesekkurler?siparis=${result.orderNumber}&anahtar=${result.accessToken}`);
    });
  };

  if (paymentForm) {
    return (
      <div className="mx-auto max-w-2xl">
        <p className="mb-4 text-lg">Siparişiniz hazır. Ödemeyi tamamlamak için 30 dakikanız var.</p>
        <IyzicoCheckoutForm content={paymentForm} />
      </div>
    );
  }

  return (
    <form noValidate className="grid gap-10 lg:grid-cols-[1fr_25rem] lg:items-start lg:gap-14" onSubmit={(event) => { event.preventDefault(); submit(); }}>
      <div className="space-y-12">
        <div ref={top}>
          {error && !error.field && <p role="alert" className="rounded-xl border border-destructive/30 bg-red-50 px-5 py-4 font-medium text-destructive">{error.message}</p>}
        </div>

        <Section title="Nereye gidecek?">
          {addresses.length > 0 && (
            <div role="group" aria-label="Kayıtlı adresler" className="flex flex-wrap gap-2">
              {addresses.map((address) => {
                const isServed = Boolean(findZone(zones, address.city, address.district));
                return (
                  <button key={address.id} type="button" disabled={!isServed} onClick={() => applyAddress(address)} className="rounded-xl border border-input px-4 py-2.5 text-left hover:border-primary disabled:opacity-50">
                    <span className="block font-medium">{address.title}</span>
                    <span className="block text-sm text-muted-foreground">{isServed ? `${address.fullName}, ${address.district}` : `${address.district} (teslimat yok)`}</span>
                  </button>
                );
              })}
            </div>
          )}
          <div id="district" tabIndex={-1} className="outline-none">
            <DistrictSelect city={city} district={district} onChange={setDeliveryLocation} invalid={error?.field === "district"} />
            {fieldError("district") && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{fieldError("district")}</p>}
            {zone && <p className="mt-2 text-sm text-muted-foreground">{zone.name}, teslimat {zone.fee > 0 ? formatCurrency(zone.fee) : "ücretsiz"}.</p>}
          </div>
          <div className="grid gap-4 sm:grid-cols-[1fr_2fr]">
            <Field label="Mahalle" htmlFor="neighborhood"><Input {...text("neighborhood")} autoComplete="off" /></Field>
            <Field label="Açık adres" htmlFor="addressLine" error={fieldError("addressLine")} hint="Sokak, bina, kat, daire. İş yeriyse şirket adını da yazın.">
              <Input {...text("addressLine")} autoComplete="off" />
            </Field>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Alıcının adı soyadı" htmlFor="recipientName" error={fieldError("recipientName")}><Input {...text("recipientName")} autoComplete="off" /></Field>
            <Field label="Alıcının cep telefonu" htmlFor="recipientPhone" error={fieldError("recipientPhone")} hint="Yalnızca teslimat için ararız.">
              <Input {...text("recipientPhone")} type="tel" inputMode="tel" placeholder="05XX XXX XX XX" autoComplete="off" />
            </Field>
          </div>
          {customer && (
            <Checkbox checked={form.saveAddress} onChange={(checked) => set("saveAddress", checked)}>Bu adresi hesabıma kaydet</Checkbox>
          )}
        </Section>

        <Section title="Ne zaman?">
          <fieldset>
            <legend className="sr-only">Teslimat günü</legend>
            <div id="deliveryDate" tabIndex={-1} className="grid grid-cols-2 gap-2 outline-none sm:grid-cols-3 lg:grid-cols-6">
              {days.map((day, index) => (
                <button
                  key={day}
                  type="button"
                  aria-pressed={form.deliveryDate === day}
                  disabled={!isDayOpen(day)}
                  onClick={() => setForm((current) => ({ ...current, deliveryDate: day }))}
                  className="rounded-lg border border-input px-3 py-2.5 text-left hover:border-primary disabled:opacity-45 aria-pressed:border-primary aria-pressed:bg-emerald-50 aria-pressed:ring-1 aria-pressed:ring-primary"
                >
                  <span className="block font-medium">{index === 0 ? "Bugün" : index === 1 ? "Yarın" : dayToDate(day).toLocaleDateString("tr-TR", { weekday: "long", timeZone: "UTC" })}</span>
                  <span className="block text-sm text-muted-foreground">{dayToDate(day).toLocaleDateString("tr-TR", { day: "numeric", month: "long", timeZone: "UTC" })}</span>
                </button>
              ))}
              <label className={cn("rounded-lg border border-input px-3 py-2.5 focus-within:border-primary", form.deliveryDate && !days.includes(form.deliveryDate) && "border-primary bg-emerald-50 ring-1 ring-primary")}>
                <span className="block font-medium">Başka gün</span>
                <input
                  type="date"
                  min={today}
                  max={addDays(today, MAX_DELIVERY_DAYS_AHEAD)}
                  value={days.includes(form.deliveryDate) ? "" : form.deliveryDate}
                  onChange={(event) => set("deliveryDate", event.target.value)}
                  className="w-full bg-transparent text-sm outline-none"
                />
              </label>
            </div>
            {fieldError("deliveryDate") && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{fieldError("deliveryDate")}</p>}
          </fieldset>
          {form.deliveryDate && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">{formatDeliveryDay(dayToDate(form.deliveryDate))} için saat</legend>
              <div id="deliverySlotId" tabIndex={-1} className="grid gap-2 outline-none sm:grid-cols-2">
                {slots.map((slot) => {
                  const problem = slotProblem(form.deliveryDate, slot);
                  return (
                    <label key={slot.id} className={cn("flex cursor-pointer items-center justify-between rounded-lg border border-input px-4 py-3 has-checked:border-primary has-checked:bg-emerald-50 has-checked:ring-1 has-checked:ring-primary has-focus-visible:outline-2 has-focus-visible:outline-ring", problem && "cursor-not-allowed opacity-45")}>
                      <input type="radio" name="slot" className="sr-only" disabled={Boolean(problem)} checked={form.deliverySlotId === slot.id && !problem} onChange={() => set("deliverySlotId", slot.id)} />
                      <span className="font-medium tabular-nums">{slot.startTime} – {slot.endTime}</span>
                      <span className="text-sm text-muted-foreground">{problem ?? slot.name}</span>
                    </label>
                  );
                })}
              </div>
              {fieldError("deliverySlotId") && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{fieldError("deliverySlotId")}</p>}
            </fieldset>
          )}
        </Section>

        <Section title="Kartta ne yazsın?">
          <TemplatePicker templates={templates} onPick={setCardMessage} />
          <div className="rounded-2xl bg-mist p-5 sm:p-8">
            <div className="gift-card mx-auto max-w-md p-6">
              <label htmlFor="cardMessage" className="sr-only">Kart notu</label>
              <Textarea
                id="cardMessage"
                rows={4}
                maxLength={CARD_LIMIT}
                value={cardMessage}
                onChange={(event) => setCardMessage(event.target.value)}
                placeholder="Notunuzu buraya yazın ya da boş bırakın"
                className="resize-none rounded-none border-0 bg-transparent p-0 font-hand text-[1.75rem]! leading-[1.15] focus-visible:ring-0"
              />
              <p className="mt-2 flex justify-between text-sm text-slate-600">
                <span>{form.isAnonymous ? "İsimsiz" : form.senderName}</span>
                <span className="tabular-nums">{cardMessage.length}/{CARD_LIMIT}</span>
              </p>
            </div>
          </div>
          <Checkbox checked={form.isAnonymous} onChange={(checked) => set("isAnonymous", checked)}>Adımı alıcıya söylemeyin</Checkbox>
          <Field label="Kurdele rengi" htmlFor="ribbonColor" className="max-w-xs">
            <select id="ribbonColor" value={form.ribbonColor} onChange={(event) => set("ribbonColor", event.target.value)} className="h-11 w-full rounded-lg border border-input bg-white px-3">
              {RIBBONS.map((ribbon) => <option key={ribbon}>{ribbon}</option>)}
            </select>
          </Field>
        </Section>

        <Section title="Sizin bilgileriniz">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Adınız soyadınız" htmlFor="senderName" error={fieldError("senderName")}><Input {...text("senderName")} autoComplete="name" /></Field>
            <Field label="Cep telefonunuz" htmlFor="senderPhone" error={fieldError("senderPhone")}><Input {...text("senderPhone")} type="tel" inputMode="tel" placeholder="05XX XXX XX XX" autoComplete="tel" /></Field>
            <Field label="E-posta adresiniz" htmlFor="email" error={fieldError("email")} hint="Sipariş durumunu buraya göndeririz." className="sm:col-span-2">
              <Input {...text("email")} type="email" autoComplete="email" />
            </Field>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Fatura</legend>
            <div className="flex gap-2">
              {(["INDIVIDUAL", "CORPORATE"] as const).map((type) => (
                <label key={type} className="cursor-pointer rounded-full border border-input px-5 py-2.5 font-medium has-checked:border-primary has-checked:bg-primary has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-ring">
                  <input type="radio" name="billingType" className="sr-only" checked={form.billingType === type} onChange={() => set("billingType", type)} />
                  {type === "INDIVIDUAL" ? "Bireysel" : "Şirket adına"}
                </label>
              ))}
            </div>
          </fieldset>
          {form.billingType === "CORPORATE" && (
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Şirket unvanı" htmlFor="companyName" error={fieldError("companyName")} className="sm:col-span-2"><Input {...text("companyName")} autoComplete="organization" /></Field>
              <Field label="Vergi dairesi" htmlFor="taxOffice" error={fieldError("taxOffice")}><Input {...text("taxOffice")} /></Field>
              <Field label="Vergi numarası" htmlFor="taxNumber" error={fieldError("taxNumber")}><Input {...text("taxNumber")} inputMode="numeric" maxLength={11} /></Field>
              <Field label="Fatura adresi" htmlFor="billingAddress" error={fieldError("billingAddress")} className="sm:col-span-2"><Input {...text("billingAddress")} /></Field>
            </div>
          )}
        </Section>

        <Section title="Ödeme">
          <fieldset className="space-y-2">
            <legend className="sr-only">Ödeme yöntemi</legend>
            {paymentMethods.map((method) => (
              <label key={method} className="flex cursor-pointer items-start gap-3 rounded-lg border border-input px-4 py-3.5 has-checked:border-primary has-checked:bg-emerald-50 has-checked:ring-1 has-checked:ring-primary">
                <input type="radio" name="paymentMethod" checked={paymentMethod === method} onChange={() => setPaymentMethod(method)} className="mt-1 size-4 accent-primary" />
                <span>
                  <span className="block font-medium">{METHOD_TEXT[method].title}</span>
                  <span className="block text-muted-foreground">{METHOD_TEXT[method].text}</span>
                </span>
              </label>
            ))}
          </fieldset>
          {paymentMethod === "IYZICO" && (
            <Field label="T.C. kimlik numaranız" htmlFor="identityNumber" error={fieldError("identityNumber")} hint="iyzico ödeme için ister. Sipariş kaydımızda saklamayız." className="max-w-xs">
              <Input id="identityNumber" inputMode="numeric" maxLength={11} autoComplete="off" value={identityNumber} aria-invalid={error?.field === "identityNumber" || undefined} onChange={(event) => setIdentityNumber(event.target.value.replace(/\D/g, ""))} />
            </Field>
          )}
        </Section>
      </div>

      <div className="space-y-5 rounded-2xl bg-secondary p-6 lg:sticky lg:top-40">
        <OrderSummary
          items={items}
          quote={quote}
          district={district}
          couponCode={form.couponCode}
          onCouponChange={(code) => set("couponCode", code)}
          couponError={fieldError("couponCode")}
        />
        <PreInformation
          seller={seller}
          buyer={{ name: form.senderName, email: form.email, phone: form.senderPhone }}
          items={items}
          quote={quote}
          delivery={form.deliveryDate ? formatDeliveryDay(dayToDate(form.deliveryDate)) : null}
          address={[form.neighborhood, form.addressLine, district, city].filter(Boolean).join(", ")}
          paymentTitle={METHOD_TEXT[paymentMethod].title}
        />
        <div>
          <Checkbox id="agreementAccepted" checked={agreed} onChange={(checked) => { setAgreed(checked); if (error?.field === "agreementAccepted") setError(null); }}>
            Ön bilgilendirme formunu ve{" "}
            <a href="/mesafeli-satis-sozlesmesi" target="_blank" className="underline underline-offset-4">mesafeli satış sözleşmesini</a> okudum, kabul ediyorum.
          </Checkbox>
          {fieldError("agreementAccepted") && <p role="alert" className="mt-1.5 text-sm font-medium text-destructive">{fieldError("agreementAccepted")}</p>}
        </div>
        {quote?.problem && <p role="alert" className="font-medium text-destructive">{quote.problem}</p>}
        <Button type="submit" size="lg" className="w-full" disabled={pending || Boolean(quote?.problem)}>
          {pending ? "Siparişiniz oluşturuluyor" : paymentMethod === "IYZICO" ? "Ödemeye geç" : "Siparişi ver"}
        </Button>
        {error?.field && error.field !== "agreementAccepted" && <p className="text-sm font-medium text-destructive">{error.message}</p>}
      </div>
    </form>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="space-y-5">
      <h2 className="font-heading text-2xl font-semibold">{title}</h2>
      {children}
    </section>
  );
}

function Checkbox({ id, checked, onChange, children }: { id?: string; checked: boolean; onChange: (checked: boolean) => void; children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-3">
      <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} className="mt-0.5 size-5 shrink-0 accent-primary" />
      <span>{children}</span>
    </label>
  );
}

function TemplatePicker({ templates, onPick }: { templates: Template[]; onPick: (message: string) => void }) {
  const categories = [...new Set(templates.map((template) => template.category))];
  const [category, setCategory] = useState<string | null>(null);
  if (categories.length === 0) return null;
  return (
    <div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Hazır not önerileri">
        {categories.map((name) => (
          <button key={name} type="button" aria-pressed={category === name} onClick={() => setCategory(category === name ? null : name)} className="min-h-10 rounded-full bg-secondary px-4 font-medium hover:bg-mist aria-pressed:bg-primary aria-pressed:text-white">{name}</button>
        ))}
      </div>
      {category && (
        <ul className="mt-3 grid gap-2 sm:grid-cols-2">
          {templates.filter((template) => template.category === category).map((template) => (
            <li key={template.title + template.message}>
              <button type="button" onClick={() => onPick(template.message)} className="h-full w-full rounded-lg border border-border px-4 py-3 text-left hover:border-primary">{template.message}</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
