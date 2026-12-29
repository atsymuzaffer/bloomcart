import { AccountNav } from "@/components/account/account-nav";

export function AccountShell({ title, text, children }: { title: string; text?: string; children: React.ReactNode }) {
  return (
    <div className="container-shop grid gap-8 py-8 lg:grid-cols-[13rem_1fr] lg:gap-14 lg:py-12">
      <AccountNav />
      <div className="min-w-0">
        <h1 className="font-heading text-3xl font-semibold lg:text-4xl">{title}</h1>
        {text && <p className="mt-2 text-lg text-muted-foreground">{text}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </div>
  );
}
