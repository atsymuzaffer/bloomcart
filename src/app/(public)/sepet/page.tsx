import type { Metadata } from "next";
import { CartPageClient } from "@/components/cart/cart-page-client";

export const metadata: Metadata = { title: "Sepetim", robots: { index: false } };

export default function CartPage() {
  return (
    <div className="container-shop py-8 lg:py-12">
      <h1 className="mb-6 font-heading text-3xl font-semibold lg:text-4xl">Sepetim</h1>
      <CartPageClient />
    </div>
  );
}
