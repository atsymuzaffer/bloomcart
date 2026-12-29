import { cn } from "@/lib/utils";

export function PageHeader({ title, text, children }: { title: string; text?: string; children?: React.ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-heading text-3xl font-semibold">{title}</h1>
        {text && <p className="mt-1 max-w-2xl text-muted-foreground">{text}</p>}
      </div>
      {children}
    </div>
  );
}

export function Panel({ title, action, className, children }: { title?: string; action?: React.ReactNode; className?: string; children: React.ReactNode }) {
  return (
    <section className={cn("rounded-xl border border-border bg-white p-5", className)}>
      {title && <div className="mb-4 flex items-baseline justify-between gap-3"><h2 className="font-heading text-xl font-semibold">{title}</h2>{action}</div>}
      {children}
    </section>
  );
}

export const cellClass = "px-4 py-3 text-left align-middle";

export function AdminTable({ head, children, empty }: { head: string[]; children: React.ReactNode; empty?: string | false }) {
  if (empty) return <p className="rounded-xl border border-border bg-white px-5 py-12 text-center text-muted-foreground">{empty}</p>;
  return (
    <div className="overflow-x-auto rounded-xl border border-border bg-white">
      <table className="w-full min-w-[44rem]">
        <thead className="border-b border-border bg-secondary text-sm">
          <tr>{head.map((label, index) => <th key={index} scope="col" className="px-4 py-2.5 text-left font-medium">{label}</th>)}</tr>
        </thead>
        <tbody className="divide-y divide-border">{children}</tbody>
      </table>
    </div>
  );
}
