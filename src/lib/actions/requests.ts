"use server";

import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { RATE_LIMIT_MESSAGE, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";
import { emailSchema } from "@/lib/validation";

const corporateSchema = z.object({
  company: z.string().trim().min(2, "Şirket adını yazın.").max(200),
  contactName: z.string().trim().min(2, "Yetkilinin adını yazın.").max(120),
  email: emailSchema,
  phone: z.string().trim().min(10, "Telefon numarasını yazın.").max(20),
  details: z.string().trim().max(5000).optional(),
});

export async function submitCorporateRequest(input: z.input<typeof corporateSchema>) {
  const parsed = corporateSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  if (!(await consumeRateLimit(`corporate:${await getClientIp()}`, 5, 60 * 60))) {
    return { success: false, error: RATE_LIMIT_MESSAGE };
  }
  await prisma.corporateRequest.create({ data: { ...parsed.data, details: parsed.data.details || null } });
  return { success: true };
}

/** Tükenen ürün stoğa girince haber verilmesi için. */
export async function requestStockAlert(variantId: string, emailInput: string) {
  const email = emailSchema.safeParse(emailInput);
  if (!email.success) return { success: false, error: email.error.issues[0].message };
  if (!(await consumeRateLimit(`stock:${await getClientIp()}`, 20, 60 * 60))) {
    return { success: false, error: RATE_LIMIT_MESSAGE };
  }
  const variant = await prisma.productVariant.findUnique({ where: { id: variantId } });
  if (!variant) return { success: false, error: "Ürün bulunamadı." };
  await prisma.stockAlert.upsert({
    where: { variantId_email: { variantId, email: email.data } },
    create: { variantId, email: email.data },
    update: { notifiedAt: null },
  });
  return { success: true };
}
