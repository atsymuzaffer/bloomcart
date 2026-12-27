"use client";

import { DownloadSimple } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

interface ExportOrderItem {
  orderNumber: string;
  recipientName: string;
  recipientPhone: string;
  city: string;
  district: string;
  total: number;
  status: string;
  createdAt: string;
  deliveryDate: string;
  itemCount: number;
}

export function OrderExportButton({
  orders,
}: {
  orders: ExportOrderItem[];
}) {
  const handleExport = () => {
    if (orders.length === 0) {
      alert("Dışa aktarılacak sipariş bulunamadı.");
      return;
    }

    const headers = [
      "Siparis No",
      "Alici Adi",
      "Alici Telefon",
      "Il",
      "Ilce",
      "Urun Adedi",
      "Toplam Tutar (TL)",
      "Durum",
      "Siparis Tarihi",
      "Teslimat Tarihi",
    ];

    const rows = orders.map((o) => [
      `"${o.orderNumber}"`,
      `"${o.recipientName.replace(/"/g, '""')}"`,
      `"${o.recipientPhone}"`,
      `"${o.city}"`,
      `"${o.district}"`,
      o.itemCount,
      o.total.toFixed(2),
      `"${o.status}"`,
      `"${o.createdAt}"`,
      `"${o.deliveryDate}"`,
    ]);

    const csvContent =
      "\uFEFF" +
      [headers.join(";"), ...rows.map((row) => row.join(";"))].join("\r\n");

    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    link.setAttribute(
      "download",
      `florist-commerce-siparisler-${new Date().toISOString().split("T")[0]}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleExport}
      className="gap-2 border-slate-300 font-medium text-xs hover:bg-slate-50"
    >
      <DownloadSimple className="h-4 w-4 text-emerald-700" />
      CSV Dışa Aktar (Excel)
    </Button>
  );
}
