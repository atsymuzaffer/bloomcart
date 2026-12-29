import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { DeliveryZoneManager } from "@/components/admin/delivery-zone-manager";

export const metadata = { title: "Teslimat bölgeleri" };

export default async function AdminDeliveryZonesPage() {
  await requirePagePermission("delivery.view");
  const zones = await prisma.deliveryZone.findMany({ orderBy: { name: "asc" } });

  return (
    <div>
      <PageHeader title="Teslimat bölgeleri" text="Yalnızca buradaki ilçelere sipariş alınır." />
      <DeliveryZoneManager
        zones={zones.map((z) => ({
          id: z.id,
          name: z.name,
          districts: z.districts,
          fee: Number(z.fee),
          sameDayCutoffTime: z.sameDayCutoffTime,
          isActive: z.isActive,
        }))}
      />
    </div>
  );
}
