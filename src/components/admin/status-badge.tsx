import type { OrderStatus } from "@/generated/prisma/enums";
import { ORDER_STATUS_LABELS, ORDER_STATUS_STYLES } from "@/lib/commerce/status";
import { cn } from "@/lib/utils";

export function StatusBadge({ status }: { status: OrderStatus }) {
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-sm font-medium", ORDER_STATUS_STYLES[status])}>{ORDER_STATUS_LABELS[status]}</span>;
}
