import Link from "next/link";

export function SectionHeading({ title, subtitle, href, linkLabel = "Tümünü gör" }: { title: string; subtitle?: string | null; href?: string; linkLabel?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-6 lg:mb-8">
      <div>
        <h2 className="font-heading text-2xl font-semibold sm:text-3xl">{title}</h2>
        {subtitle && <p className="mt-1.5 text-muted-foreground">{subtitle}</p>}
      </div>
      {href && <Link href={href} className="shrink-0 font-semibold text-primary underline-offset-4 hover:underline">{linkLabel}</Link>}
    </div>
  );
}
