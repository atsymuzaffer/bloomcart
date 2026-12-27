import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { AddressList } from "@/components/account/address-list";

export const metadata = {
  title: "Adreslerim | Florist Commerce",
};

export default async function AddressesPage() {
  const session = await auth();

  const addresses = session?.user
    ? await prisma.address.findMany({
        where: { userId: session.user.id },
        orderBy: { createdAt: "desc" },
      })
    : [];

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Adreslerim</h1>
      <AddressList
        addresses={addresses.map((a) => ({
          id: a.id,
          title: a.title,
          fullName: a.fullName,
          phone: a.phone,
          city: a.city,
          district: a.district,
          neighborhood: a.neighborhood ?? undefined,
          addressLine: a.addressLine,
          postalCode: a.postalCode ?? undefined,
        }))}
      />
    </div>
  );
}
