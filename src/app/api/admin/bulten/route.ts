import { logAdminAction } from "@/lib/audit";
import { getStaff } from "@/lib/authz";
import { storeToday } from "@/lib/commerce/dates";
import { hasPermission } from "@/lib/constants/permissions";
import { toCsv } from "@/lib/csv";
import { unsubscribeUrl } from "@/lib/newsletter";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const user = await getStaff();
  if (!user || !hasPermission(user, "marketing.view")) return new Response("Yetkiniz yok.", { status: 403 });
  const subscribers = await prisma.newsletterSubscriber.findMany({ where: { unsubscribedAt: null }, orderBy: { createdAt: "asc" } });
  await logAdminAction(user, "EXPORT_SUBSCRIBERS", "NewsletterSubscriber", null, { count: subscribers.length });
  const csv = toCsv(["E-posta", "Onay zamanı", "Ayrılma bağlantısı"], subscribers.map((s) => [s.email, s.consentAt.toISOString(), unsubscribeUrl(s.token)]));
  return new Response(csv, {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="eposta-listesi-${storeToday()}.csv"`, "Cache-Control": "no-store" },
  });
}
