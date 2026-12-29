"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const addressSchema = z.object({
  title: z.string().trim().min(2, "Adrese bir ad verin (Ev, İş…).").max(60),
  fullName: z.string().trim().min(2, "Alıcının adını yazın.").max(120),
  phone: z.string().trim().min(10, "Telefon numarasını yazın.").max(20),
  city: z.string().trim().min(2, "İl seçin.").max(60),
  district: z.string().trim().min(2, "İlçe seçin.").max(60),
  neighborhood: z.string().trim().max(120).optional(),
  addressLine: z.string().trim().min(5, "Açık adresi yazın.").max(300),
  postalCode: z.string().trim().max(10).optional(),
  isDefault: z.boolean().default(false),
});

export type AddressInput = z.input<typeof addressSchema>;

export async function saveAddress(input: AddressInput, id?: string): Promise<{ success: boolean; error?: string }> {
  const session = await auth();
  if (!session?.user) return { success: false, error: "Giriş yapmanız gerekiyor." };
  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const userId = session.user.id;
  const data = {
    ...parsed.data,
    neighborhood: parsed.data.neighborhood || null,
    postalCode: parsed.data.postalCode || null,
  };

  const found = await prisma.$transaction(async (tx) => {
    if (data.isDefault) await tx.address.updateMany({ where: { userId }, data: { isDefault: false } });
    if (id) return (await tx.address.updateMany({ where: { id, userId }, data })).count > 0;
    await tx.address.create({ data: { ...data, userId } });
    return true;
  });
  revalidatePath("/hesabim/adreslerim");
  return found ? { success: true } : { success: false, error: "Adres bulunamadı." };
}

export async function deleteAddress(id: string) {
  const session = await auth();
  if (!session?.user) return { success: false };
  await prisma.address.deleteMany({ where: { id, userId: session.user.id } });
  revalidatePath("/hesabim/adreslerim");
  return { success: true };
}
