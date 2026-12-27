import { prisma } from "@/lib/prisma";
import type { Prisma } from "@/generated/prisma/client";

export async function logAdminAction(params: {
  adminId: string;
  adminName?: string | null;
  action: string;
  target: string;
  targetId?: string | null;
  details?: Prisma.InputJsonValue;
  ipAddress?: string | null;
}) {
  try {
    await prisma.adminAuditLog.create({
      data: {
        adminId: params.adminId,
        adminName: params.adminName,
        action: params.action,
        target: params.target,
        targetId: params.targetId,
        details: params.details ?? undefined,
        ipAddress: params.ipAddress,
      },
    });
  } catch (error) {
    console.error("Admin Audit Log error:", error);
  }
}
