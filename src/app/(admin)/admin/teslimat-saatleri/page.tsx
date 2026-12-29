import { DeliverySlotManager } from "@/components/admin/delivery-slot-manager";
import { PageHeader } from "@/components/admin/page-header";
import { requirePagePermission } from "@/lib/authz";
import { hasPermission } from "@/lib/constants/permissions";
import { prisma } from "@/lib/prisma";

export const metadata = { title: "Teslimat saatleri" };

export default async function AdminDeliverySlotsPage() {
  const user = await requirePagePermission("delivery.view");
  const slots = await prisma.deliverySlot.findMany({ orderBy: { order: "asc" } });
  return (
    <>
      <PageHeader title="Teslimat saatleri" text="Müşterinin seçebileceği saat aralıkları. Sınır dolunca o gün için aralık kapanır." />
      <DeliverySlotManager slots={slots.map(({ id, name, startTime, endTime, maxCapacity, isAvailable, order }) => ({ id, name, startTime, endTime, maxCapacity, isAvailable, order }))} canEdit={hasPermission(user, "delivery.edit")} />
    </>
  );
}
