import { prisma } from "@/lib/prisma";
import { DeliveryZoneManager } from "@/components/admin/delivery-zone-manager";

export const metadata = { title: "Teslimat Bölgeleri | Admin" };

export default async function AdminDeliveryZonesPage() {
  const zones = await prisma.deliveryZone.findMany({ orderBy: { name: "asc" } });

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-semibold">Teslimat Bölgeleri</h1>
        <p className="mt-1 text-muted-foreground">{zones.length} bölge tanımlı</p>
      </div>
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
