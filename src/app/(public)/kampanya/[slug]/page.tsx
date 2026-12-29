import { notFound, permanentRedirect } from "next/navigation";
import { getCategoryBySlug } from "@/lib/data/catalog";

/** Eski kampanya bağlantıları aynı adlı gönderim amacı kategorisine gider. */
export default async function CampaignPage({ params }: { params: Promise<{ slug: string }> }) {
  const category = await getCategoryBySlug((await params).slug);
  if (!category) notFound();
  permanentRedirect(`/kategori/${category.slug}`);
}
