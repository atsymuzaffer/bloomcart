"use client";

import type { CartQuote } from "@/lib/actions/checkout";
import { formatCurrency } from "@/lib/format";
import type { CartItem } from "@/store/cart-store";

/** Mesafeli Sözleşmeler Yönetmeliği'nin ödeme öncesinde gösterilmesini istediği bilgiler. */
export function PreInformation({
  seller, buyer, items, quote, delivery, address, paymentTitle,
}: {
  seller: { name: string; address: string; phone: string; email: string };
  buyer: { name: string; email: string; phone: string };
  items: CartItem[];
  quote: CartQuote | null;
  delivery: string | null;
  address: string;
  paymentTitle: string;
}) {
  return (
    <details className="rounded-lg bg-white px-4 py-3">
      <summary className="cursor-pointer font-medium">Ön bilgilendirme formu</summary>
      <div className="mt-3 max-h-72 space-y-3 overflow-y-auto text-sm leading-relaxed text-slate-700">
        <p><strong>Satıcı:</strong> {seller.name}, {seller.address}, {seller.phone}, {seller.email}</p>
        <p><strong>Alıcı:</strong> {[buyer.name, buyer.phone, buyer.email].filter(Boolean).join(", ") || "Formu doldurunca görünür"}</p>
        <div>
          <strong>Ürünler:</strong>
          <ul className="list-disc pl-5">
            {items.map((item) => <li key={item.variantId}>{item.productName}{item.variantLabel && ` (${item.variantLabel})`}, {item.quantity} adet</li>)}
          </ul>
        </div>
        <p><strong>Vergiler dahil toplam:</strong> {quote ? `${formatCurrency(quote.total)} (teslimat ${quote.deliveryFee === 0 ? "ücretsiz" : formatCurrency(quote.deliveryFee)})` : "Hesaplanıyor"}</p>
        <p><strong>Teslimat:</strong> {[delivery, address].filter(Boolean).join(", ") || "Formu doldurunca görünür"}</p>
        <p><strong>Ödeme:</strong> {paymentTitle}</p>
        <p>
          <strong>Cayma hakkı:</strong> Taze çiçek çabuk bozulabilen bir üründür. Mesafeli Sözleşmeler Yönetmeliği uyarınca çabuk bozulan
          ürünlerde 14 günlük cayma hakkı kullanılamaz. Vazo, oyuncak gibi bozulmayan ürünlerde bu hak saklıdır.
        </p>
        <p>
          <strong>Hasarlı ya da eksik teslimat:</strong> Fotoğrafıyla birlikte yukarıdaki iletişim bilgilerinden bize ulaşın. Şikâyetlerinizi
          Tüketici Hakem Heyetine ve Tüketici Mahkemesine de iletebilirsiniz.
        </p>
      </div>
    </details>
  );
}
