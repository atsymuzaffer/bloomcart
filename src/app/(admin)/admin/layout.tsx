import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { auth } from "@/lib/auth";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (!session?.user) {
    redirect("/admin/login");
  }

  if (session.user.role !== "ADMIN" && session.user.role !== "STAFF") {
    redirect("/admin/login?error=unauthorized");
  }

  return (
    <div className="flex h-full min-h-screen">
      <AdminSidebar 
        userName={session.user.name ?? session.user.email ?? "Yönetici"}
        userRole={session.user.role}
        isSuperAdmin={(session.user as any).isSuperAdmin}
        permissions={(session.user as any).permissions}
      />
      <div className="flex-1 overflow-x-hidden bg-slate-100/60">
        <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
      </div>
    </div>
  );
}
