"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export interface ApplyCouponItem {
  variantId: string;
  quantity: number;
}

export async function applyCoupon(
  code: string,
  subtotal: number,
  items?: ApplyCouponItem[]
) {
  try {
    const cleanCode = code.toUpperCase().trim();
    const coupon = await prisma.coupon.findUnique({
      where: { code: cleanCode },
    });

    if (!coupon) {
      return { success: false, error: "Geçersiz kupon kodu." };
    }

    if (!coupon.isActive) {
      return { success: false, error: "Bu kupon artık aktif değil." };
    }

    const now = new Date();
    if (coupon.startsAt && now < coupon.startsAt) {
      return { success: false, error: "Bu kupon henüz kullanım tarihine ulaşmadı." };
    }
    if (coupon.endsAt && now > coupon.endsAt) {
      return { success: false, error: "Bu kuponun son kullanma tarihi geçmiştir." };
    }

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return { success: false, error: "Bu kuponun toplam kullanım limiti dolmuştur." };
    }

    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
      return {
        success: false,
        error: `Bu kupon için minimum sepet tutarı ${Number(coupon.minOrderAmount).toFixed(2)} ₺ olmalıdır.`,
      };
    }

    // Kapsam (Scope) Doğrulaması: Kategori veya Ürün kısıtı varsa kontrol et
    let eligibleSubtotal = subtotal;

    if (items && items.length > 0 && (coupon.scope === "CATEGORY" || coupon.scope === "PRODUCT")) {
      const variantIds = items.map((i) => i.variantId);
      const variants = await prisma.productVariant.findMany({
        where: { id: { in: variantIds } },
        include: { product: true },
      });

      if (coupon.scope === "CATEGORY" && coupon.categoryIds.length > 0) {
        const eligibleItems = items.filter((item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return v && coupon.categoryIds.includes(v.product.categoryId);
        });

        if (eligibleItems.length === 0) {
          return {
            success: false,
            error: "Bu kupon kodu yalnızca seçili kategorilerdeki çiçeklerde geçerlidir.",
          };
        }

        eligibleSubtotal = eligibleItems.reduce((sum, item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return sum + (v ? Number(v.price) * item.quantity : 0);
        }, 0);
      } else if (coupon.scope === "PRODUCT" && coupon.productIds.length > 0) {
        const eligibleItems = items.filter((item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return v && coupon.productIds.includes(v.productId);
        });

        if (eligibleItems.length === 0) {
          return {
            success: false,
            error: "Bu kupon kodu yalnızca seçili özel ürünlerde geçerlidir.",
          };
        }

        eligibleSubtotal = eligibleItems.reduce((sum, item) => {
          const v = variants.find((vr) => vr.id === item.variantId);
          return sum + (v ? Number(v.price) * item.quantity : 0);
        }, 0);
      }
    }

    let discountAmount = 0;
    if (coupon.type === "PERCENT") {
      discountAmount = Math.round((eligibleSubtotal * Number(coupon.value)) / 100);
      // Maksimum indirim limiti varsa uygula
      if (coupon.maxDiscount && discountAmount > Number(coupon.maxDiscount)) {
        discountAmount = Number(coupon.maxDiscount);
      }
    } else {
      // FIXED
      discountAmount = Math.min(Number(coupon.value), eligibleSubtotal);
    }

    return {
      success: true,
      discount: discountAmount,
      couponId: coupon.id,
      couponCode: coupon.code,
      type: coupon.type,
      value: Number(coupon.value),
      scope: coupon.scope,
    };
  } catch (error) {
    console.error("Coupon apply error:", error);
    return { success: false, error: "Kupon uygulanırken bir hata oluştu." };
  }
}
