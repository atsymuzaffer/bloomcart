import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import { getStaff } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { getPublicSiteSettings } from "@/lib/data/settings";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: { default: "Yönetim", template: "%s | Yönetim" }, robots: { index: false } };

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const user = await getStaff();
  if (!user) redirect("/admin/login");

  const count = (permission: string, query: () => Promise<number>) => (hasPermission(user, permission) ? query() : 0);
  const [settings, requests, messages, reviews] = await Promise.all([
    getPublicSiteSettings(),
    count("orders.view", () => prisma.orderRequest.count({ where: { status: "OPEN" } })),
    count("messages.view", () => prisma.contactMessage.count({ where: { isRead: false } })),
    count("reviews.view", () => prisma.review.count({ where: { isApproved: false } })),
  ]);

  return (
    <div className="min-h-screen bg-secondary lg:flex print:bg-white">
      <AdminSidebar
        siteName={settings.siteName}
        user={{ name: user.name ?? user.email ?? "Yönetici", role: user.role, isSuperAdmin: user.isSuperAdmin, permissions: user.permissions }}
        badges={{ requests, messages, reviews }}
      />
      <main className="min-w-0 flex-1 px-4 py-6 lg:px-8 lg:py-8 print:p-0"><div className="mx-auto max-w-6xl">{children}</div></main>
    </div>
  );
}
