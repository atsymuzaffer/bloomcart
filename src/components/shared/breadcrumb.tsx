import Link from "next/link";
import { CaretRight } from "@phosphor-icons/react/ssr";
import { BreadcrumbJsonLd } from "@/components/seo/json-ld";

/** Son öge bulunulan sayfadır ve bağlantı değildir. */
export function Breadcrumb({ items }: { items: { name: string; href: string }[] }) {
  const all = [{ name: "Ana sayfa", href: "/" }, ...items];
  return (
    <nav aria-label="Sayfa yolu" className="py-5 text-sm text-muted-foreground">
      <BreadcrumbJsonLd items={all} />
      <ol className="flex flex-wrap items-center gap-x-1.5 gap-y-1">
        {all.map((item, index) => (
          <li key={item.href} className="flex items-center gap-1.5">
            {index > 0 && <CaretRight className="size-3" aria-hidden />}
            {index === all.length - 1 ? (
              <span aria-current="page" className="text-foreground">{item.name}</span>
            ) : (
              <Link href={item.href} className="underline-offset-4 hover:text-foreground hover:underline">{item.name}</Link>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}
