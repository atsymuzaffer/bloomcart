import Image from "next/image";
import Link from "next/link";
import type { Order, OrderItem } from "@/generated/prisma/client";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/commerce/status";
import { formatCurrency, formatDeliveryDay } from "@/lib/format";
import { cn } from "@/lib/utils";

export function OrderList({ orders }: { orders: (Order & { items: OrderItem[] })[] }) {
  return (
    <ul className="divide-y divide-border border-y border-border">
      {orders.map((order) => (
        <li key={order.id}>
          <Link href={`/hesabim/siparislerim/${order.orderNumber}`} className="flex flex-wrap items-center gap-x-5 gap-y-3 py-5 hover:bg-secondary/60 sm:flex-nowrap">
            <span className="flex -space-x-4">
              {order.items.slice(0, 3).map((item) => (
                <span key={item.id} className="relative block aspect-4/5 w-14 overflow-hidden rounded-md bg-mist ring-2 ring-white">
                  {item.imageSnapshot && <Image src={item.imageSnapshot} alt="" fill sizes="56px" className="object-cover" />}
                </span>
              ))}
            </span>
            <span className="min-w-0 flex-1 basis-1/2 sm:basis-0">
              <span className="block text-lg font-semibold">{order.recipientName} için</span>
              <span className="block text-muted-foreground">{formatDeliveryDay(order.deliveryDate)}</span>
              <span className="block text-sm text-muted-foreground">{order.orderNumber}</span>
            </span>
            <span className={cn("rounded-full px-3 py-1 text-sm font-medium", ORDER_STATUS_STYLES[order.status])}>{ORDER_STATUS_LABELS[order.status]}</span>
            <span className="w-24 text-right font-semibold tabular-nums">{formatCurrency(Number(order.total))}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
