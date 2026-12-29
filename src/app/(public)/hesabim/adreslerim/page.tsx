import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { AddressManager } from "@/components/account/address-manager";
import { requireCustomer } from "@/lib/customer";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Adreslerim", robots: { index: false } };

export default async function AddressesPage() {
  const { id: userId } = await requireCustomer("/hesabim/adreslerim");
  const addresses = await prisma.address.findMany({ where: { userId }, orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }] });
  return (
    <AccountShell title="Adreslerim" text="Sık çiçek gönderdiğiniz adresleri kaydedin, ödemede tek dokunuşla seçin.">
      <AddressManager
        addresses={addresses.map(({ id, title, fullName, phone, city, district, neighborhood, addressLine, isDefault }) => ({
          id, title, fullName, phone, city, district, neighborhood: neighborhood ?? "", addressLine, isDefault,
        }))}
      />
    </AccountShell>
  );
}
