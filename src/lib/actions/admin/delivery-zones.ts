"use server";

import { z } from "zod";
import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

const zoneSchema = z.object({
  id: z.string().optional(),
  name: z.string().min(2, "Bölge adı en az 2 karakter olmalıdır").max(80),
  districts: z.array(z.string().min(1)).min(1, "En az bir ilçe seçilmelidir"),
  fee: z.number().min(0, "Kurye ücreti 0 veya daha büyük olmalıdır"),
  sameDayCutoffTime: z.string().regex(/^\d{2}:\d{2}$/, "Saat formatı HH:MM olmalıdır"),
  isActive: z.boolean(),
});

export type DeliveryZoneInput = z.infer<typeof zoneSchema>;

export async function upsertDeliveryZone(input: DeliveryZoneInput) {
  const actor = await requirePermission("delivery.edit");
  const parsed = zoneSchema.safeParse(input);
  if (!parsed.success) return { success: false, error: parsed.error.issues[0].message };
  const data = parsed.data;

  // 1. Bir ilçe birden fazla aktif bölgeye eklenemez kuralı kontrolü
  const existingZones = await prisma.deliveryZone.findMany({
    where: {
      id: data.id ? { not: data.id } : undefined,
    },
  });

  const conflicts: { district: string; zoneName: string }[] = [];

  for (const existingZone of existingZones) {
    for (const district of data.districts) {
      // Tam eşleşme veya İl - İlçe karşılaştırması
      const isConflict = existingZone.districts.some(
        (d) => d.trim().toLocaleLowerCase("tr-TR") === district.trim().toLocaleLowerCase("tr-TR")
      );

      if (isConflict) {
        conflicts.push({
          district,
          zoneName: existingZone.name,
        });
      }
    }
  }

  if (conflicts.length > 0) {
    const errorDetails = conflicts
      .map((c) => `"${c.district}" ilçesi zaten "${c.zoneName}" bölgesine eklenmiştir`)
      .join(". ");
    return {
      success: false,
      error: `Çakışma Tespit Edildi: ${errorDetails}. Bir ilçe yalnızca tek bir teslimat bölgesine atanabilir!`,
    };
  }

  if (data.id) {
    await prisma.deliveryZone.update({
      where: { id: data.id },
      data: {
        name: data.name,
        districts: data.districts,
        fee: data.fee,
        sameDayCutoffTime: data.sameDayCutoffTime,
        isActive: data.isActive,
      },
    });
  } else {
    await prisma.deliveryZone.create({
      data: {
        name: data.name,
        districts: data.districts,
        fee: data.fee,
        sameDayCutoffTime: data.sameDayCutoffTime,
        isActive: data.isActive,
      },
    });
  }

  revalidatePath("/admin/teslimat-bolgeleri");
  revalidatePath("/checkout");
  await logAdminAction(actor, "UPSERT_DELIVERY_ZONE", "DeliveryZone", input.id, { name: input.name });
  return { success: true };
}

export async function deleteDeliveryZone(id: string) {
  const actor = await requirePermission("delivery.edit");
  await prisma.deliveryZone.delete({ where: { id } });
  revalidatePath("/admin/teslimat-bolgeleri");
  revalidatePath("/checkout");
  await logAdminAction(actor, "DELETE_DELIVERY_ZONE", "DeliveryZone", id);
  return { success: true };
}
