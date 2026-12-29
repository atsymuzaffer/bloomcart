"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash,
  PencilSimple,
  Ticket,
  Percent,
  Coins,
  Users,
  Sparkle,
  ShoppingCart,
  Moon,
  Globe,
  Folders,
  Flower,
  CheckCircle,
  MagnifyingGlass,
} from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { upsertCoupon, deleteCoupon } from "@/lib/actions/admin/coupons";

export interface CouponData {
  id: string;
  code: string;
  title: string;
  description: string;
  type: "PERCENT" | "FIXED";
  value: number;
  minOrderAmount: number | null;
  maxDiscount: number | null;
  startsAt: string | null;
  endsAt: string | null;
  usageLimit: number | null;
  perUserLimit: number | null;
  usedCount: number;
  isActive: boolean;
  scope: "ALL" | "CATEGORY" | "PRODUCT";
  categoryIds: string[];
  productIds: string[];
  targetAudience: "ALL_PUBLIC" | "ALL_CUSTOMERS" | "NEW_CUSTOMERS" | "ACTIVE_CUSTOMERS" | "INACTIVE_CUSTOMERS";
}

interface CategoryOption {
  id: string;
  name: string;
}

interface ProductOption {
  id: string;
  name: string;
  categoryId: string;
}

const emptyForm = {
  id: undefined as string | undefined,
  code: "",
  title: "",
  description: "",
  type: "PERCENT" as "PERCENT" | "FIXED",
  value: 10,
  minOrderAmount: "" as string | number,
  maxDiscount: "" as string | number,
  startsAt: "" as string,
  endsAt: "" as string,
  usageLimit: "" as string | number,
  perUserLimit: 1 as string | number,
  isActive: true,
  scope: "ALL" as "ALL" | "CATEGORY" | "PRODUCT",
  categoryIds: [] as string[],
  productIds: [] as string[],
  targetAudience: "ALL_PUBLIC" as "ALL_PUBLIC" | "ALL_CUSTOMERS" | "NEW_CUSTOMERS" | "ACTIVE_CUSTOMERS" | "INACTIVE_CUSTOMERS",
};

const AUDIENCE_LABELS = {
  ALL_PUBLIC: {
    label: "Herkese Açık Kod",
    desc: "Hesaplara otomatik tanımlanmaz; müşteri sepet/ödeme adımında kodu elle girer.",
    icon: Globe,
    badgeColor: "bg-blue-50 text-blue-700 border-blue-200",
  },
  ALL_CUSTOMERS: {
    label: "Tüm Müşteriler",
    desc: "Tüm kayıtlı kullanıcıların 'Hesabım > Kuponlarım' sayfasına tanımlanır.",
    icon: Users,
    badgeColor: "bg-purple-50 text-purple-700 border-purple-200",
  },
  NEW_CUSTOMERS: {
    label: "Yeni Kayıt Olanlar (Son 30 Gün)",
    desc: "Sisteme son 30 günde kaydolan yeni üyelere özel hoşgeldin indirimi.",
    icon: Sparkle,
    badgeColor: "bg-amber-50 text-amber-700 border-amber-200",
  },
  ACTIVE_CUSTOMERS: {
    label: "Aktif Müşteriler (Son 30 Gün)",
    desc: "Son 30 günde alışveriş yapmış sadık müşterilere tanımlanır.",
    icon: ShoppingCart,
    badgeColor: "bg-emerald-50 text-emerald-700 border-emerald-200",
  },
  INACTIVE_CUSTOMERS: {
    label: "Pasif Müşteriler (Geri Kazanım)",
    desc: "60+ gündür alışveriş yapmamış kullanıcılara hatırlatma ve geri kazanım kuponu.",
    icon: Moon,
    badgeColor: "bg-rose-50 text-rose-700 border-rose-200",
  },
};

export function CouponManager({
  coupons,
  categories = [],
  products = [],
}: {
  coupons: CouponData[];
  categories?: CategoryOption[];
  products?: ProductOption[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [couponSearch, setCouponSearch] = useState("");
  const [productSearch, setProductSearch] = useState("");
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const filteredCoupons = useMemo(() => {
    if (!couponSearch.trim()) return coupons;
    const q = couponSearch.toLowerCase().trim();
    return coupons.filter(
      (c) =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        (c.description || "").toLowerCase().includes(q)
    );
  }, [coupons, couponSearch]);

  const filteredProducts = useMemo(() => {
    if (!productSearch) return products.slice(0, 15);
    return products.filter((p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase())
    );
  }, [products, productSearch]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setFeedbackMessage(null);

    const res = await upsertCoupon({
      id: form.id,
      code: form.code.toUpperCase().trim(),
      title: form.title,
      description: form.description,
      type: form.type,
      value: Number(form.value),
      minOrderAmount: form.minOrderAmount ? Number(form.minOrderAmount) : null,
      maxDiscount: form.maxDiscount ? Number(form.maxDiscount) : null,
      startsAt: form.startsAt || null,
      endsAt: form.endsAt || null,
      usageLimit: form.usageLimit ? Number(form.usageLimit) : null,
      perUserLimit: form.perUserLimit ? Number(form.perUserLimit) : null,
      isActive: form.isActive,
      scope: form.scope,
      categoryIds: form.categoryIds,
      productIds: form.productIds,
      targetAudience: form.targetAudience,
    });

    setIsSubmitting(false);
    // Kural hatasında form açık kalır, girilenler kaybolmaz
    if (!res.success) {
      setFeedbackMessage(res.error ?? "Kupon kaydedilemedi.");
      return;
    }
    setOpen(false);
    setForm(emptyForm);
    router.refresh();

    if (res?.assignedCount && res.assignedCount > 0) {
      alert(`Kupon başarıyla kaydedildi ve ${res.assignedCount} müşterinin hesabına otomatik olarak tanımlandı!`);
    }
  };

  const handleDelete = async (id: string, code: string) => {
    if (!confirm(`"${code}" kuponunu silmek istediğinize emin misiniz?`)) return;
    await deleteCoupon(id);
    router.refresh();
  };

  const handleEdit = (coupon: CouponData) => {
    setForm({
      id: coupon.id,
      code: coupon.code,
      title: coupon.title || "",
      description: coupon.description || "",
      type: coupon.type,
      value: coupon.value,
      minOrderAmount: coupon.minOrderAmount || "",
      maxDiscount: coupon.maxDiscount || "",
      startsAt: coupon.startsAt || "",
      endsAt: coupon.endsAt || "",
      usageLimit: coupon.usageLimit || "",
      perUserLimit: coupon.perUserLimit || "",
      isActive: coupon.isActive,
      scope: coupon.scope,
      categoryIds: coupon.categoryIds || [],
      productIds: coupon.productIds || [],
      targetAudience: coupon.targetAudience || "ALL_PUBLIC",
    });
    setOpen(true);
  };

  const toggleCategory = (catId: string) => {
    setForm((prev) => {
      const exists = prev.categoryIds.includes(catId);
      return {
        ...prev,
        categoryIds: exists
          ? prev.categoryIds.filter((id) => id !== catId)
          : [...prev.categoryIds, catId],
      };
    });
  };

  const toggleProduct = (prodId: string) => {
    setForm((prev) => {
      const exists = prev.productIds.includes(prodId);
      return {
        ...prev,
        productIds: exists
          ? prev.productIds.filter((id) => id !== prodId)
          : [...prev.productIds, prodId],
      };
    });
  };

  return (
    <div className="flex flex-col gap-5">


      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-border">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={couponSearch}
            onChange={(e) => setCouponSearch(e.target.value)}
            placeholder="Kupon kodu, başlık veya açıklama ile ara..."
            className="pl-10 rounded-xl text-sm h-10 border-border bg-secondary"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-muted-foreground bg-secondary px-3.5 py-2 rounded-xl">
            {filteredCoupons.length} / {coupons.length} Kupon
          </span>

          <Button
            onClick={() => {
              setForm(emptyForm);
              setOpen(true);
            }}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm gap-2 h-10 px-5 "
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Kupon Oluştur</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary border-b border-border">
              <TableHead className="font-bold text-sm text-foreground py-3.5 pl-4">Kupon & Başlık</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">İndirim</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Kapsam (Ürün/Kategori)</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Hedef Kitle</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Min. Sepet</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Kullanım</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredCoupons.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-muted-foreground text-sm">
                  Aramanıza uygun kupon bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredCoupons.map((coupon) => {
                const aud = AUDIENCE_LABELS[coupon.targetAudience] || AUDIENCE_LABELS.ALL_PUBLIC;
                const AudIcon = aud.icon;

                return (
                  <TableRow key={coupon.id} className="hover:bg-secondary transition-colors border-b border-border">
                    <TableCell className="py-3 pl-4">
                      <div className="flex items-center gap-2.5">
                        <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 flex items-center justify-center shrink-0">
                          <Ticket className="h-5 w-5" weight="bold" />
                        </div>
                        <div>
                          <span className="font-bold text-sm font-mono bg-secondary border border-border px-2 py-0.5 rounded-md text-foreground">
                            {coupon.code}
                          </span>
                          {coupon.title && (
                            <p className="text-sm font-semibold text-foreground mt-0.5 truncate max-w-[180px]">
                              {coupon.title}
                            </p>
                          )}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      <span className="font-bold text-sm text-emerald-800 font-mono">
                        {coupon.type === "PERCENT" ? `%${coupon.value} İndirim` : `${formatCurrency(coupon.value)} İndirim`}
                      </span>
                      {coupon.maxDiscount && (
                        <p className="text-sm text-muted-foreground">Maks: {formatCurrency(coupon.maxDiscount)}</p>
                      )}
                    </TableCell>

                    <TableCell>
                      {coupon.scope === "ALL" ? (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-foreground bg-secondary border border-border px-2 py-0.5 rounded-md">
                          <Globe className="h-3 w-3" /> Tüm Ürünler
                        </span>
                      ) : coupon.scope === "CATEGORY" ? (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-blue-700 bg-blue-50 border border-blue-200 px-2 py-0.5 rounded-md">
                          <Folders className="h-3 w-3" /> {coupon.categoryIds.length} Kategori
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-sm font-semibold text-purple-700 bg-purple-50 border border-purple-200 px-2 py-0.5 rounded-md">
                          <Flower className="h-3 w-3" /> {coupon.productIds.length} Özel Ürün
                        </span>
                      )}
                    </TableCell>

                    <TableCell>
                      <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-lg text-sm font-bold border ${aud.badgeColor}`}>
                        <AudIcon className="h-3.5 w-3.5 shrink-0" weight="bold" />
                        <span>{aud.label}</span>
                      </span>
                    </TableCell>

                    <TableCell className="text-sm text-foreground font-medium">
                      {coupon.minOrderAmount ? formatCurrency(coupon.minOrderAmount) : <span className="text-muted-foreground">Limitsiz</span>}
                    </TableCell>

                    <TableCell>
                      <span className="text-sm font-semibold text-foreground">
                        {coupon.usedCount} {coupon.usageLimit ? `/ ${coupon.usageLimit}` : "Kullanım"}
                      </span>
                    </TableCell>

                    <TableCell>
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-bold ${
                          coupon.isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                            : "bg-secondary text-muted-foreground border border-border"
                        }`}
                      >
                        <span className={`h-1.5 w-1.5 rounded-full ${coupon.isActive ? "bg-emerald-600" : "bg-slate-400"}`} />
                        {coupon.isActive ? "Aktif" : "Pasif"}
                      </span>
                    </TableCell>

                    <TableCell className="text-right pr-4">
                      <div className="flex items-center justify-end gap-1.5">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(coupon)}
                          className="h-8 w-8 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary"
                          title="Kuponu Düzenle"
                        >
                          <PencilSimple className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleDelete(coupon.id, coupon.code)}
                          className="h-8 w-8 rounded-lg text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                          title="Kuponu Sil"
                        >
                          <Trash className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>

      {/* Kupon Oluşturma & Düzenleme Modalı */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-xl p-6 bg-white border border-border ">
          <DialogHeader>
            <div className="flex items-center gap-2 text-emerald-700 font-bold text-sm">
              <Ticket className="h-4 w-4" weight="bold" />
              <span>Kupon & Kampanya Yapılandırması</span>
            </div>
            <DialogTitle className="font-heading text-xl font-semibold text-foreground">
              {form.id ? "Kuponu Düzenle & Hedef Kitleyi Güncelle" : "Yeni İndirim Kuponu Oluştur"}
            </DialogTitle>
            <DialogDescription className="text-sm text-muted-foreground">
              Kuponun indirim oranını, geçerli olacağı ürün veya kategorileri ve tanımlanacağı müşteri kitlesini belirleyin.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-5 mt-2">
            {feedbackMessage && <p role="alert" className="sticky top-0 z-10 rounded-lg bg-red-50 p-3 font-medium text-destructive">{feedbackMessage}</p>}
            
            {/* 1. Temel Kupon Bilgileri */}
            <div className="bg-secondary border border-border rounded-xl p-4 space-y-4">
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Ticket className="h-4 w-4 text-emerald-600" />
                <span>1. Kupon Kodu & İndirim Oranı</span>
              </h4>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="coupon-code" className="text-sm font-bold text-foreground">
                    Kupon Kodu * (Büyük Harf)
                  </Label>
                  <Input
                    id="coupon-code"
                    required
                    placeholder="Örn: BAHAR20, ILKSIPARIS"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })}
                    className="font-mono font-bold rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-title" className="text-sm font-bold text-foreground">
                    Kupon Başlığı (Müşteri Panelinde Görünür)
                  </Label>
                  <Input
                    id="coupon-title"
                    placeholder="Örn: %20 Bahar Hoşgeldin İndirimi"
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label className="text-sm font-bold text-foreground">İndirim Türü</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, type: "PERCENT" })}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                        form.type === "PERCENT"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 "
                          : "border-border bg-white text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      <Percent className="h-3.5 w-3.5" /> Yüzde (%)
                    </button>
                    <button
                      type="button"
                      onClick={() => setForm({ ...form, type: "FIXED" })}
                      className={`flex items-center justify-center gap-1.5 py-2 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                        form.type === "FIXED"
                          ? "border-emerald-600 bg-emerald-50 text-emerald-900 "
                          : "border-border bg-white text-muted-foreground hover:bg-secondary"
                      }`}
                    >
                      <Coins className="h-3.5 w-3.5" /> Sabit (TL)
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-value" className="text-sm font-bold text-foreground">
                    İndirim Değeri * ({form.type === "PERCENT" ? "%" : "TL"})
                  </Label>
                  <Input
                    id="coupon-value"
                    type="number"
                    min={1}
                    required
                    value={form.value}
                    onChange={(e) => setForm({ ...form, value: Number(e.target.value) })}
                    className="rounded-xl text-sm font-bold"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-min" className="text-sm font-bold text-foreground">
                    Min. Sepet Tutarı (TL)
                  </Label>
                  <Input
                    id="coupon-min"
                    type="number"
                    placeholder="Opsiyonel (Örn: 500)"
                    value={form.minOrderAmount}
                    onChange={(e) => setForm({ ...form, minOrderAmount: e.target.value })}
                    className="rounded-xl text-sm"
                  />
                </div>
              </div>

              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="coupon-max" className="text-sm font-bold text-foreground">
                    Maks. İndirim Limiti (TL)
                  </Label>
                  <Input
                    id="coupon-max"
                    type="number"
                    placeholder="Yüzde indirimler için limit (Örn: 250)"
                    value={form.maxDiscount}
                    onChange={(e) => setForm({ ...form, maxDiscount: e.target.value })}
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-ends" className="text-sm font-bold text-foreground">
                    Son Kullanma Tarihi
                  </Label>
                  <Input
                    id="coupon-ends"
                    type="date"
                    value={form.endsAt}
                    onChange={(e) => setForm({ ...form, endsAt: e.target.value })}
                    className="rounded-xl text-sm font-medium"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-limit" className="text-sm font-bold text-foreground">
                    Toplam Kullanım Limiti
                  </Label>
                  <Input
                    id="coupon-limit"
                    type="number"
                    placeholder="Örn: 100 kişi"
                    value={form.usageLimit}
                    onChange={(e) => setForm({ ...form, usageLimit: e.target.value })}
                    className="rounded-xl text-sm"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="coupon-user-limit">Müşteri başına kullanım</Label>
                  <Input
                    id="coupon-user-limit"
                    type="number"
                    min={1}
                    placeholder="Boşsa sınırsız"
                    value={form.perUserLimit}
                    onChange={(e) => setForm({ ...form, perUserLimit: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* 2. Müşteri Hedef Kitle & Otomatik Tanımlama */}
            <div className="bg-secondary border border-border rounded-xl p-4 space-y-3">
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Users className="h-4 w-4 text-purple-600" />
                <span>2. Müşteri Hedef Kitlesi & Otomatik Tanımlama</span>
              </h4>

              <div className="grid sm:grid-cols-1 gap-2.5">
                {(Object.keys(AUDIENCE_LABELS) as (keyof typeof AUDIENCE_LABELS)[]).map((key) => {
                  const item = AUDIENCE_LABELS[key];
                  const Icon = item.icon;
                  const isSelected = form.targetAudience === key;

                  return (
                    <label
                      key={key}
                      onClick={() => setForm({ ...form, targetAudience: key })}
                      className={`flex items-start gap-3 p-3 rounded-xl border transition-all cursor-pointer text-left ${
                        isSelected
                          ? "border-purple-600 bg-purple-50/60 "
                          : "border-border bg-white hover:bg-secondary"
                      }`}
                    >
                      <input
                        type="radio"
                        name="targetAudience"
                        checked={isSelected}
                        onChange={() => setForm({ ...form, targetAudience: key })}
                        className="mt-1 text-purple-600"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <Icon className={`h-4 w-4 ${isSelected ? "text-purple-700" : "text-muted-foreground"}`} weight="bold" />
                          <span className="font-bold text-sm text-foreground">{item.label}</span>
                        </div>
                        <p className="text-sm text-muted-foreground mt-0.5 leading-relaxed">
                          {item.desc}
                        </p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 3. Kupon Kapsamı (Geçerli Olduğu Kategori ve Ürünler) */}
            <div className="bg-secondary border border-border rounded-xl p-4 space-y-3.5">
              <h4 className="font-bold text-sm text-foreground flex items-center gap-2">
                <Folders className="h-4 w-4 text-blue-600" />
                <span>3. Kupon Kapsamı (Hangi Çiçeklerde Geçerli?)</span>
              </h4>

              <div className="grid sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => setForm({ ...form, scope: "ALL" })}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    form.scope === "ALL"
                      ? "border-blue-600 bg-blue-50 text-blue-900 "
                      : "border-border bg-white text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <Globe className="h-4 w-4" /> Tüm Ürünlerde Geçerli
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, scope: "CATEGORY" })}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    form.scope === "CATEGORY"
                      ? "border-blue-600 bg-blue-50 text-blue-900 "
                      : "border-border bg-white text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <Folders className="h-4 w-4" /> Seçili Kategorilerde ({form.categoryIds.length})
                </button>

                <button
                  type="button"
                  onClick={() => setForm({ ...form, scope: "PRODUCT" })}
                  className={`flex items-center justify-center gap-1.5 p-2.5 rounded-xl text-sm font-bold border transition-all cursor-pointer ${
                    form.scope === "PRODUCT"
                      ? "border-blue-600 bg-blue-50 text-blue-900 "
                      : "border-border bg-white text-muted-foreground hover:bg-secondary"
                  }`}
                >
                  <Flower className="h-4 w-4" /> Seçili Özel Ürünlerde ({form.productIds.length})
                </button>
              </div>

              {/* Kategori Seçim Kutusu */}
              {form.scope === "CATEGORY" && (
                <div className="pt-2 space-y-2">
                  <Label className="text-sm font-bold text-foreground">
                    Kuponun Geçerli Olacağı Kategorileri İşaretleyin:
                  </Label>
                  <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto p-2 rounded-xl bg-white border border-border">
                    {categories.map((cat) => {
                      const isSelected = form.categoryIds.includes(cat.id);
                      return (
                        <button
                          key={cat.id}
                          type="button"
                          onClick={() => toggleCategory(cat.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-bold border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-blue-600 text-white border-blue-600 "
                              : "bg-secondary text-foreground border-border hover:bg-secondary"
                          }`}
                        >
                          {isSelected && <CheckCircle className="h-3.5 w-3.5" weight="fill" />}
                          <span>{cat.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Ürün Seçim Kutusu */}
              {form.scope === "PRODUCT" && (
                <div className="pt-2 space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm font-bold text-foreground">
                      Kuponun Geçerli Olacağı Çiçekleri Seçin:
                    </Label>
                    <span className="text-sm font-bold text-purple-700">
                      {form.productIds.length} Ürün Seçildi
                    </span>
                  </div>

                  <Input
                    placeholder="Çiçek adı ara..."
                    value={productSearch}
                    onChange={(e) => setProductSearch(e.target.value)}
                    className="rounded-xl text-sm mb-2"
                  />

                  <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-2 rounded-xl bg-white border border-border">
                    {filteredProducts.map((prod) => {
                      const isSelected = form.productIds.includes(prod.id);
                      return (
                        <button
                          key={prod.id}
                          type="button"
                          onClick={() => toggleProduct(prod.id)}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-sm font-medium border transition-all cursor-pointer ${
                            isSelected
                              ? "bg-purple-600 text-white border-purple-600 font-bold "
                              : "bg-secondary text-foreground border-border hover:bg-secondary"
                          }`}
                        >
                          {isSelected && <CheckCircle className="h-3.5 w-3.5" weight="fill" />}
                          <span className="truncate max-w-[200px]">{prod.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Durum & Butonlar */}
            <div className="flex items-center justify-between pt-2 border-t border-border">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded text-emerald-600 focus:ring-emerald-500 h-4 w-4"
                />
                <span className="text-sm font-bold text-foreground">Kupon Aktif</span>
              </label>

              <div className="flex items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setOpen(false)}
                  className="rounded-xl text-sm px-4"
                >
                  Vazgeç
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-2.5"
                >
                  {isSubmitting
                    ? "İşleniyor..."
                    : form.targetAudience !== "ALL_PUBLIC"
                    ? "Kaydet ve Müşterilere Dağıt"
                    : "Kuponu Kaydet"}
                </Button>
              </div>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
