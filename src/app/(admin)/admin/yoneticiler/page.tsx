import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { AdminUserManager } from "@/components/admin/admin-user-manager";

export const metadata = { title: "Ekip ve yetkiler" };
export default async function AdminUsersPage() {
  const actor = await requirePagePermission("admins.manage");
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
    <div>
      <PageHeader title="Ekip ve yetkiler" text="Panele kimlerin girebileceğini ve neleri değiştirebileceğini belirleyin." />

      <AdminUserManager
        initialUsers={users}
        currentUserId={actor.id}
      />
    </div>
  );
}
