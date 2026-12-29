import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AuthShell } from "@/components/auth/auth-shell";
import { LoginForm } from "@/components/auth/login-form";
import { getStaff } from "@/lib/authz";

export const metadata: Metadata = { title: "Yönetim girişi", robots: { index: false } };

export default async function AdminLoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const [staff, { error }] = await Promise.all([getStaff(), searchParams]);
  if (staff) redirect("/admin");
  return (
    <main className="min-h-screen bg-secondary">
      <AuthShell title="Yönetim girişi" text={error ? "Bu hesap yönetim paneline giremez. Yetkili bir hesapla giriş yapın." : "Mağaza ekibi için."}>
        <LoginForm callbackUrl="/admin" showRegister={false} />
      </AuthShell>
    </main>
  );
}
