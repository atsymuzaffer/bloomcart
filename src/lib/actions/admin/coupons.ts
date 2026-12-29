"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { addDays, storeDayStart } from "@/lib/commerce/dates";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

const couponSchema = z.object({
  id: z.string().optional(),
  code: z.string().min(2).max(30),
  title: z.string().optional(),
  description: z.string().optional(),
  type: z.enum(["PERCENT", "FIXED"]),
  value: z.number().positive(),
  minOrderAmount: z.number().positive().optional().nullable(),
  maxDiscount: z.number().positive().optional().nullable(),
  startsAt: z.string().optional().nullable(),
  endsAt: z.string().optional().nullable(),
  usageLimit: z.number().int().positive().optional().nullable(),
  perUserLimit: z.number().int().positive().optional().nullable(),
  isActive: z.boolean(),
  scope: z.enum(["ALL", "CATEGORY", "PRODUCT"]).default("ALL"),
  categoryIds: z.array(z.string()).default([]),
  productIds: z.array(z.string()).default([]),
  targetAudience: z.enum([
    "ALL_PUBLIC",
    "ALL_CUSTOMERS",
    "NEW_CUSTOMERS",
    "ACTIVE_CUSTOMERS",
    "INACTIVE_CUSTOMERS",
  ]).default("ALL_PUBLIC"),
});

export type CouponInput = z.infer<typeof couponSchema>;

export async function upsertCoupon(input: CouponInput) {
  const actor = await requirePermission(input.id ? "coupons.edit" : "coupons.create");
  const parsed = couponSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const data = parsed.data;
  if (data.type === "PERCENT" && data.value > 100) {
    return { success: false, error: "Yüzde indirim 100'den büyük olamaz." };
  }

  const formattedCode = data.code.toUpperCase().trim();
  // Tarihler İstanbul saatine göre; bitiş günü gün sonuna kadar geçerlidir
  const startsAtDate = data.startsAt ? storeDayStart(data.startsAt.slice(0, 10)) : null;
  const endsAtDate = data.endsAt
    ? new Date(storeDayStart(addDays(data.endsAt.slice(0, 10), 1)).getTime() - 1000)
    : null;
  const duplicate = await prisma.coupon.findUnique({ where: { code: formattedCode } });
  if (duplicate && duplicate.id !== data.id) {
    return { success: false, error: "Bu kod başka bir kuponda kullanılıyor." };
  }

  let couponId = data.id;

  if (couponId) {
    await prisma.coupon.update({
      where: { id: couponId },
      data: {
        code: formattedCode,
        title: data.title || null,
        description: data.description || null,
        type: data.type,
        value: data.value,
        minOrderAmount: data.minOrderAmount ?? null,
        maxDiscount: data.maxDiscount ?? null,
        startsAt: startsAtDate,
        endsAt: endsAtDate,
        usageLimit: data.usageLimit ?? null,
        perUserLimit: data.perUserLimit ?? null,
        isActive: data.isActive,
        scope: data.scope,
        categoryIds: data.categoryIds,
        productIds: data.productIds,
        targetAudience: data.targetAudience,
      },
    });
  } else {
    const created = await prisma.coupon.create({
      data: {
        code: formattedCode,
        title: data.title || null,
        description: data.description || null,
        type: data.type,
        value: data.value,
        minOrderAmount: data.minOrderAmount ?? null,
        maxDiscount: data.maxDiscount ?? null,
        startsAt: startsAtDate,
        endsAt: endsAtDate,
        usageLimit: data.usageLimit ?? null,
        perUserLimit: data.perUserLimit ?? null,
        isActive: data.isActive,
        scope: data.scope,
        categoryIds: data.categoryIds,
        productIds: data.productIds,
        targetAudience: data.targetAudience,
      },
    });
    couponId = created.id;
  }

  // Hedef Kitleye Otomatik Atama Mantığı
  let assignedCount = 0;
  if (data.targetAudience !== "ALL_PUBLIC" && couponId) {
    let targetUsers: { id: string }[] = [];

    if (data.targetAudience === "ALL_CUSTOMERS") {
      // Tüm kayıtlı müşteriler
      targetUsers = await prisma.user.findMany({ select: { id: true } });
    } else if (data.targetAudience === "NEW_CUSTOMERS") {
      // Son 30 günde kayıt olan müşteriler
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      targetUsers = await prisma.user.findMany({
        where: { createdAt: { gte: thirtyDaysAgo } },
        select: { id: true },
      });
    } else if (data.targetAudience === "ACTIVE_CUSTOMERS") {
      // Son 30 gün içinde siparişi olan müşteriler
      const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
      const orders = await prisma.order.findMany({
        where: { createdAt: { gte: thirtyDaysAgo }, userId: { not: null } },
        select: { userId: true },
        distinct: ["userId"],
      });
      targetUsers = orders
        .map((o) => ({ id: o.userId! }))
        .filter((u) => Boolean(u.id));
    } else if (data.targetAudience === "INACTIVE_CUSTOMERS") {
      // Son 60 gündür sipariş vermemiş müşteriler
      const sixtyDaysAgo = new Date(Date.now() - 60 * 24 * 60 * 60 * 1000);
      const recentOrders = await prisma.order.findMany({
        where: { createdAt: { gte: sixtyDaysAgo }, userId: { not: null } },
        select: { userId: true },
        distinct: ["userId"],
      });
      const activeUserIds = new Set(recentOrders.map((o) => o.userId).filter(Boolean));
      const allUsers = await prisma.user.findMany({ select: { id: true } });
      targetUsers = allUsers.filter((u) => !activeUserIds.has(u.id));
    }

    const { count } = await prisma.userCoupon.createMany({
      data: targetUsers.map((user) => ({ userId: user.id, couponId: couponId! })),
      skipDuplicates: true,
    });
    assignedCount = count;
  }

  revalidatePath("/admin/kuponlar");
  revalidatePath("/hesabim/kuponlar");
  await logAdminAction(actor, "UPSERT_COUPON", "Coupon", input.id, { code: input.code });
  return { success: true, assignedCount };
}

export async function deleteCoupon(id: string) {
  const actor = await requirePermission("coupons.delete");
  await prisma.coupon.delete({ where: { id } });
  revalidatePath("/admin/kuponlar");
  revalidatePath("/hesabim/kuponlar");
  await logAdminAction(actor, "DELETE_COUPON", "Coupon", id);
  return { success: true };
}
