import type { RequestStatus } from "@/generated/prisma/enums";

export const CORPORATE_STATUS_LABELS: Record<RequestStatus, string> = { OPEN: "Yeni", APPROVED: "Anlaşıldı", REJECTED: "Olumsuz" };
