import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { AdminUserManager } from "@/components/admin/admin-user-manager";
import { hasPermission } from "@/lib/constants/permissions";

export const metadata = {
  title: "Yöneticiler & Yetkilendirme | Florist Commerce Admin",
};
export const dynamic = "force-dynamic";

export default async function AdminUsersPage() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  const user = session.user as any;
  const canAccess = user.isSuperAdmin || user.role === "ADMIN" || hasPermission(user, "admins.manage");

  if (!canAccess) {
    redirect("/admin");
  }

  const users = await prisma.user.findMany({
    where: {
      role: { in: ["ADMIN", "STAFF"] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      role: true,
      permissions: true,
      isSuperAdmin: true,
      isActive: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: [
      { isSuperAdmin: "desc" },
      { role: "asc" },
      { createdAt: "desc" },
    ],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Yöneticiler & Yetki Yönetimi
        </h1>
        <p className="text-muted-foreground mt-2">
          Admin paneline erişebilecek personelleri ekleyin, hazır rol şablonları veya ayrıntılı yetki matrisi ile her modül için özel yetkilendirme yapın.
        </p>
      </div>

      <AdminUserManager
        initialUsers={users}
        currentUserId={session.user.id}
      />
    </div>
  );
}
