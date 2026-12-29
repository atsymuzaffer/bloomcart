import Link from "next/link";

export const ADMIN_PAGE_SIZE = 50;

export function parsePage(value: string | undefined) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export function Pager({ page, total, params }: { page: number; total: number; params: Record<string, string | undefined> }) {
  const last = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  if (last === 1) return null;
  const href = (target: number) => `?${new URLSearchParams({ ...Object.fromEntries(Object.entries(params).filter((entry): entry is [string, string] => Boolean(entry[1]))), sayfa: String(target) })}`;
  const link = "rounded-full border border-input bg-white px-4 py-2 font-medium hover:border-primary";
  return (
    <nav aria-label="Sayfalar" className="mt-5 flex items-center justify-between">
      {page > 1 ? <Link href={href(page - 1)} className={link}>Önceki</Link> : <span />}
      <span className="text-muted-foreground">{page} / {last}</span>
      {page < last ? <Link href={href(page + 1)} className={link}>Sonraki</Link> : <span />}
    </nav>
  );
}
