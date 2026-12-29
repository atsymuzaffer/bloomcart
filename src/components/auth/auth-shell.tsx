export function AuthShell({ title, text, children }: { title: string; text?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="mx-auto max-w-md px-4 py-12 lg:py-20">
      <h1 className="font-heading text-4xl font-semibold">{title}</h1>
      {text && <p className="mt-2 text-lg text-muted-foreground">{text}</p>}
      <div className="mt-8">{children}</div>
    </div>
  );
}
