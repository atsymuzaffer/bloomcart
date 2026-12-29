import { CorporateRequestForm } from "@/components/admin/corporate-request-form";
import { PageHeader } from "@/components/admin/page-header";
import { ADMIN_PAGE_SIZE, Pager, parsePage } from "@/components/admin/pager";
import { requirePagePermission } from "@/lib/authz";
import { CORPORATE_STATUS_LABELS } from "@/lib/constants/corporate";
import { hasPermission } from "@/lib/constants/permissions";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Kurumsal talepler" };

export default async function CorporateRequestsPage({ searchParams }: { searchParams: Promise<{ sayfa?: string }> }) {
  const user = await requirePagePermission("marketing.view");
  const page = parsePage((await searchParams).sayfa);
  const [requests, total] = await Promise.all([
    prisma.corporateRequest.findMany({ orderBy: [{ status: "asc" }, { createdAt: "desc" }], take: ADMIN_PAGE_SIZE, skip: (page - 1) * ADMIN_PAGE_SIZE }),
    prisma.corporateRequest.count(),
  ]);
  const link = "text-primary underline underline-offset-4";
  return (
    <>
      <PageHeader title="Kurumsal talepler" text="Kurumsal siparişler sayfasından gelen teklif istekleri." />
      {requests.length === 0 ? <p className="rounded-xl border border-border bg-white py-12 text-center text-muted-foreground">Henüz talep yok.</p> : (
        <ul className="space-y-4">
          {requests.map((request) => (
            <li key={request.id} className={`rounded-xl border bg-white p-5 ${request.status === "OPEN" ? "border-primary" : "border-border"}`}>
              <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-semibold">{request.company}</h2><span className="text-sm text-muted-foreground">{formatDateTime(request.createdAt)}</span></div>
              <p>{request.contactName}, <a href={`tel:${request.phone}`} className={link}>{request.phone}</a>, <a href={`mailto:${request.email}`} className={link}>{request.email}</a></p>
              {request.details && <p className="mt-2 whitespace-pre-line">{request.details}</p>}
              {hasPermission(user, "marketing.edit") ? <CorporateRequestForm id={request.id} status={request.status} adminNote={request.adminNote ?? ""} /> : <p className="mt-2 text-muted-foreground">{CORPORATE_STATUS_LABELS[request.status]}</p>}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={total} params={{}} />
    </>
  );
}
