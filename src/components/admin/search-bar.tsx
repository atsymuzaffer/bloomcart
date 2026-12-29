import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function SearchBar({ defaultValue, placeholder, children }: { defaultValue?: string; placeholder: string; children?: React.ReactNode }) {
  return (
    <form role="search" className="mb-5 flex flex-wrap gap-3">
      <Input name="q" defaultValue={defaultValue} aria-label="Ara" placeholder={placeholder} className="w-auto min-w-60 flex-1" />
      {children}
      <Button type="submit" className="h-11">Ara</Button>
    </form>
  );
}
