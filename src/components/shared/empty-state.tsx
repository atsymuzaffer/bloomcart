import Link from "next/link";
import { Button } from "@/components/ui/button";

export function EmptyState({ title, text, href, action }: { title: string; text: string; href?: string; action?: string }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl bg-secondary px-6 py-16 text-center">
      <h2 className="font-heading text-xl font-semibold">{title}</h2>
      <p className="max-w-md text-muted-foreground">{text}</p>
      {href && action && <Button asChild size="lg" className="mt-3"><Link href={href}>{action}</Link></Button>}
    </div>
  );
}
