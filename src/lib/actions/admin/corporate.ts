"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import type { RequestStatus } from "@/generated/prisma/enums";

export async function updateCorporateRequest(id: string, status: RequestStatus, adminNote: string) {
  const actor = await requirePermission("marketing.edit");
  await prisma.corporateRequest.update({
    where: { id },
    data: { status, adminNote: adminNote.trim().slice(0, 2000) || null },
  });
  await logAdminAction(actor, "UPDATE_CORPORATE_REQUEST", "CorporateRequest", id, { status });
  revalidatePath("/admin/kurumsal-talepler");
  return { success: true };
}
