import { CartPageClient } from "@/components/cart/cart-page-client";

export const metadata = {
  title: "Sepetim | Florist Commerce",
};

export default function CartPage() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="mb-8 font-heading text-3xl font-semibold">Sepetim</h1>
      <CartPageClient />
    </div>
  );
}
