"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { useSubmit } from "@/hooks/use-submit";
import { addVariantStock } from "@/lib/actions/admin/products";

export function StockInput({ variantId, name }: { variantId: string; name: string }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  return (
    <form className="flex items-center gap-2" onSubmit={submit((data) => addVariantStock(variantId, Number(data.get("amount"))), () => router.refresh())}>
      <Input name="amount" type="number" required aria-label={`${name} için eklenecek adet`} placeholder="+10" className="h-10 w-24" />
      <Button type="submit" size="sm" variant="outline" disabled={pending}>Ekle</Button>
      {result && !result.success && <FormMessage result={result} />}
    </form>
  );
}
