import Image from "next/image";
import { getPageBySlug } from "@/lib/data/settings";
import type { Metadata } from "next";

export async function generateMetadata(): Promise<Metadata> {
  const page = await getPageBySlug("hakkimizda");
  return {
    title: page?.metaTitle || "Hakkımızda | Florist Commerce",
    description: page?.metaDescription || "Florist Commerce hakkında kurumsal bilgiler ve hikayemiz.",
  };
}

export default async function AboutPage() {
  const page = await getPageBySlug("hakkimizda");

  return (
    <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
      <h1 className="font-heading text-4xl font-semibold text-slate-900">
        {page?.title || "Hakkımızda"}
      </h1>

      <div className="relative mt-8 aspect-video overflow-hidden rounded-3xl bg-secondary shadow-sm">
        <Image
          src="/images/placeholder.svg"
          alt="Atölyemizde çiçek düzenlemesi"
          fill
          className="object-cover"
        />
      </div>

      <div className="mt-8">
        {page?.content ? (
          <div
            dangerouslySetInnerHTML={{ __html: page.content }}
            className="prose prose-slate max-w-none text-slate-700 leading-relaxed space-y-4"
          />
        ) : (
          <div className="prose prose-neutral max-w-none text-muted-foreground space-y-4">
            <p className="text-lg leading-relaxed">
              Florist Commerce, 2015 yılından bu yana İstanbul&apos;da butik bir atölye
              olarak yola çıktı. Bugün, şehrin dört bir yanına aynı gün teslimat
              yapan, taze kesim çiçeklerle hediyeyi bir sanata dönüştüren bir ekip
              olarak çalışıyoruz.
            </p>
            <p className="leading-relaxed">
              Her buket, çiçek tedarikçilerimizden sipariş günü temin edilen taze
              kesim çiçeklerden, deneyimli çiçek tasarımcılarımız tarafından elle
              hazırlanır.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
