import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { DeleteAccountForm, PasswordForm, ProfileForm } from "@/components/account/profile-forms";
import { requireCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Üyelik bilgilerim", robots: { index: false } };

export default async function ProfilePage() {
  const { id } = await requireCustomer("/hesabim/uyelik-bilgileri");
  const user = await prisma.user.findUniqueOrThrow({ where: { id } });
  const heading = "mb-5 font-heading text-2xl font-semibold";
  return (
    <AccountShell title="Üyelik bilgilerim">
      <div className="space-y-12">
        <ProfileForm user={{ name: user.name ?? "", email: user.email, phone: user.phone ?? "", marketingConsent: user.marketingConsent }} />
        <section><h2 className={heading}>Şifre</h2><PasswordForm /></section>
        {user.role === "CUSTOMER" && (
          <section>
            <h2 className={heading}>Hesabı sil</h2>
            <p className="mb-5 max-w-xl text-muted-foreground">Adresleriniz, hatırlatıcılarınız, favorileriniz ve yorumlarınız silinir. Yasal saklama süresi olan sipariş kayıtları hesabınızla bağı koparılarak tutulur.</p>
            <DeleteAccountForm />
          </section>
        )}
      </div>
    </AccountShell>
  );
}
