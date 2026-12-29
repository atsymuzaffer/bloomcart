import "server-only";
import { prisma } from "@/lib/prisma";
import {
  calculateDeliveryFee,
  calculateSubtotal,
  calculateTotal,
  evaluateCoupon,
  findZone,
  type PricedLine,
  type ZoneRule,
} from "./pricing";

export interface CartInput {
  /** Ürün varyantının ya da ekstranın kimliği. */
  variantId: string;
  quantity: number;
  customMessage?: string;
}

export interface QuoteLine extends PricedLine {
  id: string;
  variantId: string | null;
  addonId: string | null;
  name: string;
  slug: string | null;
  variantLabel: string | null;
  image: string | null;
  /** Ekstralarda stok takibi yoktur. */
  stock: number | null;
  customMessage: string | null;
}

export interface Quote {
  lines: QuoteLine[];
  /** Artık satılmayan sepet satırlarının kimlikleri. */
  unavailableIds: string[];
  zone: ZoneRule | null;
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  freeShippingThreshold: number;
  minOrderAmount: number;
  coupon: { id: string; code: string; usageLimit: number | null; assignedOnly: boolean } | null;
  couponError: string | null;
}

/** Ürünün kategorisi ile birlikte tüm üst kategorilerini bulur. */
async function getCategoryPaths(): Promise<(id: string) => string[]> {
  const categories = await prisma.category.findMany({ select: { id: true, parentId: true } });
  const parents = new Map(categories.map((c) => [c.id, c.parentId]));
  return (id) => {
    const path: string[] = [];
    for (let current: string | null | undefined = id; current && !path.includes(current); current = parents.get(current)) {
      path.push(current);
    }
    return path;
  };
}

/** Sepeti her zaman veritabanındaki güncel fiyat, stok ve kurallarla hesaplar. */
export async function buildQuote(input: {
  items: CartInput[];
  city?: string;
  district?: string;
  couponCode?: string;
  userId?: string | null;
}): Promise<Quote> {
  const merged = new Map<string, CartInput>();
  for (const item of input.items) {
    const existing = merged.get(item.variantId);
    if (existing) existing.quantity += item.quantity;
    else merged.set(item.variantId, { ...item });
  }
  const ids = [...merged.keys()];

  const [variants, addons, zones, settings, categoryPath] = await Promise.all([
    prisma.productVariant.findMany({
      where: { id: { in: ids }, product: { isActive: true } },
      include: { product: { include: { images: { orderBy: { order: "asc" }, take: 1 } } } },
    }),
    prisma.addon.findMany({ where: { id: { in: ids }, isActive: true } }),
    prisma.deliveryZone.findMany({ where: { isActive: true }, orderBy: { name: "asc" } }),
    prisma.siteSettings.findUnique({ where: { id: "default" } }),
    getCategoryPaths(),
  ]);

  const lines: QuoteLine[] = [];
  const unavailableIds: string[] = [];
  for (const item of merged.values()) {
    const variant = variants.find((v) => v.id === item.variantId);
    const addon = addons.find((a) => a.id === item.variantId);
    const shared = { id: item.variantId, quantity: item.quantity, customMessage: item.customMessage?.trim() || null };
    if (variant) {
      lines.push({
        ...shared,
        kind: "product",
        productId: variant.productId,
        variantId: variant.id,
        addonId: null,
        categoryIds: categoryPath(variant.product.categoryId),
        name: variant.product.name,
        slug: variant.product.slug,
        variantLabel: variant.label,
        image: variant.product.images[0]?.url ?? null,
        unitPrice: Number(variant.price),
        stock: variant.stock,
      });
    } else if (addon) {
      lines.push({
        ...shared,
        kind: "addon",
        productId: null,
        variantId: null,
        addonId: addon.id,
        categoryIds: [],
        name: addon.name,
        slug: null,
        variantLabel: null,
        image: addon.image,
        unitPrice: Number(addon.price),
        stock: null,
      });
    } else {
      unavailableIds.push(item.variantId);
    }
  }

  const freeShippingThreshold = Number(settings?.freeShippingThreshold ?? 0);
  const minOrderAmount = Number(settings?.minOrderAmount ?? 0);
  const matched = findZone(zones, input.city ?? "", input.district ?? "");
  const zone = matched && { ...matched, fee: Number(matched.fee) };
  const subtotal = calculateSubtotal(lines);
  const deliveryFee = zone ? calculateDeliveryFee(subtotal, zone.fee, freeShippingThreshold) : 0;

  let discount = 0;
  let coupon: Quote["coupon"] = null;
  let couponError: string | null = null;
  const code = input.couponCode?.trim().toUpperCase();
  if (code) {
    const record = await prisma.coupon.findUnique({ where: { code } });
    const [assignment, timesUsed] =
      record && input.userId
        ? await Promise.all([
            prisma.userCoupon.findUnique({
              where: { userId_couponId: { userId: input.userId, couponId: record.id } },
            }),
            prisma.order.count({
              where: { userId: input.userId, couponCode: code, status: { notIn: ["CANCELLED", "REFUNDED"] } },
            }),
          ])
        : [null, 0];
    const result = evaluateCoupon(
      record && {
        ...record,
        value: Number(record.value),
        minOrderAmount: record.minOrderAmount === null ? null : Number(record.minOrderAmount),
        maxDiscount: record.maxDiscount === null ? null : Number(record.maxDiscount),
      },
      lines,
      {
        isLoggedIn: Boolean(input.userId),
        isAssigned: Boolean(assignment),
        isUsed: assignment?.isUsed ?? false,
        timesUsed,
      }
    );
    if (result.ok && record) {
      discount = result.discount;
      coupon = {
        id: record.id,
        code: record.code,
        usageLimit: record.usageLimit,
        assignedOnly: record.targetAudience !== "ALL_PUBLIC",
      };
    } else if (!result.ok) {
      couponError = result.error;
    }
  }

  return {
    lines,
    unavailableIds,
    zone,
    subtotal,
    discount,
    deliveryFee,
    total: calculateTotal(subtotal, discount, deliveryFee),
    freeShippingThreshold,
    minOrderAmount,
    coupon,
    couponError,
  };
}

/** Siparişi engelleyen ilk sorunu müşteriye gösterilecek cümleyle döner. */
export function findQuoteProblem(quote: Quote): string | null {
  if (quote.unavailableIds.length > 0) {
    return "Sepetinizdeki bazı ürünler artık satışta değil. Sepetinizi güncelleyip tekrar deneyin.";
  }
  if (!quote.lines.some((line) => line.kind === "product")) return "Sepetinizde en az bir ürün olmalı.";
  const short = quote.lines.find((line) => line.stock !== null && line.stock < line.quantity);
  if (short) {
    return short.stock === 0
      ? `${short.name} tükendi. Sepetinizden çıkarıp devam edebilirsiniz.`
      : `${short.name} için stokta ${short.stock} adet kaldı.`;
  }
  if (quote.subtotal < quote.minOrderAmount) {
    return `Sipariş verebilmek için sepet tutarı en az ${quote.minOrderAmount.toLocaleString("tr-TR")} TL olmalı.`;
  }
  return null;
}
