import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { CMSPageManager } from "@/components/admin/cms-page-manager";

export const metadata = {
  title: "Kurumsal & Bilgilendirme Sayfaları | Florist Commerce Admin",
};
export const dynamic = "force-dynamic";

export default async function AdminPagesPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/admin/login");
  }

  const pages = await prisma.page.findMany({
    orderBy: { updatedAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Kurumsal & Bilgilendirme Sayfa Yönetimi
        </h1>
        <p className="text-muted-foreground mt-2">
          Hakkımızda, Kurumsal, Gizlilik Politikası, Kullanım Şartları ve oluşturacağınız tüm özel sayfaları zengin HTML editörü ile buradan yönetebilirsiniz.
        </p>
      </div>

      <CMSPageManager initialPages={pages} />
    </div>
  );
}
