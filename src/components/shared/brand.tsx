import Image from "next/image";
import { cn } from "@/lib/utils";

/** Panelden logo yüklenmişse logo, yoksa mağaza adı. */
export function Brand({ name, logoUrl, className }: { name: string; logoUrl?: string | null; className?: string }) {
  if (logoUrl) {
    return (
      <Image src={logoUrl} alt={name} width={176} height={40} unoptimized className={cn("h-9 w-auto max-w-44 object-contain object-left", className)} />
    );
  }
  return (
    <span className={cn("flex items-center gap-2 font-heading text-xl font-bold tracking-tight sm:text-2xl", className)}>
      <svg viewBox="0 0 32 32" className="size-7 shrink-0" aria-hidden>
        {[0, 72, 144, 216, 288].map((angle) => (
          <ellipse key={angle} cx="16" cy="8.5" rx="5" ry="7" fill="#c4326b" transform={`rotate(${angle} 16 16)`} />
        ))}
        <circle cx="16" cy="16" r="4" fill="#f2b632" />
      </svg>
      {name}
    </span>
  );
}
