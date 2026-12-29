export function CheckboxField({ name, defaultChecked, required, children }: { name: string; defaultChecked?: boolean; required?: boolean; children: React.ReactNode }) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={defaultChecked} required={required} className="mt-0.5 size-5 shrink-0 accent-primary" />
      <span>{children}</span>
    </label>
  );
}
