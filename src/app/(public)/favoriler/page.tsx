import type { Metadata } from "next";
import { FavoritesClient } from "./favorites-client";

export const metadata: Metadata = { title: "Favorilerim", robots: { index: false } };

export default function FavoritesPage() {
  return (
    <div className="container-shop pt-8 lg:pt-12">
      <h1 className="mb-8 font-heading text-3xl font-semibold lg:text-4xl">Favorilerim</h1>
      <FavoritesClient />
    </div>
  );
}
