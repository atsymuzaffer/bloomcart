import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { ProfileFormClient } from "@/components/account/profile-form-client";
import { User } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Üyelik Bilgilerim | Florist Commerce",
};

export default async function UserProfilePage() {
  const session = await auth();
  if (!session?.user?.id) {
    redirect("/giris?callbackUrl=/hesabim/uyelik-bilgileri");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { name: true, email: true, phone: true },
  });

  if (!user) {
    redirect("/giris");
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <User className="h-7 w-7 text-emerald-700" />
          Üyelik Bilgilerim & Hesap Ayarları
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Profil bilgilerinizi, iletişim tercihlerinizi ve hesap güvenliğinizi yönetin.
        </p>
      </div>

      <ProfileFormClient
        initialUser={{
          name: user.name || "",
          email: user.email || "",
          phone: user.phone || "",
        }}
      />
    </div>
  );
}
