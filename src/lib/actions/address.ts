"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

const addressSchema = z.object({
  title: z.string().min(2).max(60),
  fullName: z.string().min(2).max(120),
  phone: z.string().min(10).max(20),
  city: z.string().min(2).max(60),
  district: z.string().min(2).max(60),
  neighborhood: z.string().max(120).optional(),
  addressLine: z.string().min(5).max(300),
  postalCode: z.string().max(10).optional(),
});

export type AddressInput = z.infer<typeof addressSchema>;

export async function createAddress(input: AddressInput) {
  const session = await auth();
  if (!session?.user) return { success: false, error: "unauthenticated" };

  const parsed = addressSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: "Lütfen tüm zorunlu alanları doldurun." };
  }

  await prisma.address.create({
    data: { ...parsed.data, userId: session.user.id },
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true };
}

export async function deleteAddress(addressId: string) {
  const session = await auth();
  if (!session?.user) return { success: false };

  await prisma.address.deleteMany({
    where: { id: addressId, userId: session.user.id },
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true };
}
