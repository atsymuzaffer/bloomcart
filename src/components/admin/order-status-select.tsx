"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus } from "@/lib/actions/admin/orders";
import type { OrderStatus } from "@/generated/prisma/enums";

const STATUS_OPTIONS: { value: OrderStatus; label: string }[] = [
  { value: "PENDING", label: "Ödeme Bekleniyor" },
  { value: "CONFIRMED", label: "Onaylandı" },
  { value: "PREPARING", label: "Hazırlanıyor" },
  { value: "OUT_FOR_DELIVERY", label: "Teslimatta" },
  { value: "DELIVERED", label: "Teslim Edildi" },
  { value: "CANCELLED", label: "İptal Edildi" },
  { value: "REFUNDED", label: "İade Edildi" },
];

export function OrderStatusSelect({
  orderId,
  currentStatus,
}: {
  orderId: string;
  currentStatus: OrderStatus;
}) {
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();

  return (
    <div className="flex items-center gap-2">
      <label htmlFor="order-status" className="text-sm text-muted-foreground">
        Durum:
      </label>
      <select
        id="order-status"
        value={status}
        disabled={isPending}
        onChange={(e) => {
          const next = e.target.value as OrderStatus;
          setStatus(next);
          startTransition(() => {
            updateOrderStatus(orderId, next);
          });
        }}
        className="rounded-lg border border-border bg-card px-3 py-2 text-sm disabled:opacity-60"
      >
        {STATUS_OPTIONS.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}
