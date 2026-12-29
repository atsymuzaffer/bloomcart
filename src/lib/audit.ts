import "server-only";
import { prisma } from "@/lib/prisma";
import { getClientIp } from "@/lib/request";
import type { Prisma } from "@/generated/prisma/client";
import type { SessionUser } from "@/types/next-auth";

/** Yönetici işlemini kaydeder. Kayıt hatası asıl işlemi bozmaz. */
export async function logAdminAction(
  actor: SessionUser,
  action: string,
  target: string,
  targetId?: string | null,
  details?: Prisma.InputJsonValue
) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminId: actor.id,
        adminName: actor.name ?? actor.email,
        action,
        target,
        targetId,
        details,
        ipAddress: await getClientIp(),
      },
    });
  } catch (error) {
    console.error("İşlem kaydı yazılamadı:", error);
  }
}
