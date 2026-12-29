/** Etiket, alan ve hata iletisini birbirine bağlar. */
export function Field({
  label, htmlFor, error, hint, className, children,
}: {
  label: string;
  htmlFor: string;
  error?: string | null;
  hint?: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="mb-1.5 block text-sm font-medium">{label}</label>
      {children}
      {error ? (
        <p id={`${htmlFor}-hata`} role="alert" className="mt-1.5 text-sm font-medium text-destructive">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      )}
    </div>
  );
}
