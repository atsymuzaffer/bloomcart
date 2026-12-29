"use client";

import { useRouter } from "next/navigation";
import { selectClass } from "@/components/shared/district-select";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import type { RequestStatus } from "@/generated/prisma/enums";
import { field, useSubmit } from "@/hooks/use-submit";
import { updateCorporateRequest } from "@/lib/actions/admin/corporate";
import { CORPORATE_STATUS_LABELS } from "@/lib/constants/corporate";

export function CorporateRequestForm({ id, status, adminNote }: { id: string; status: RequestStatus; adminNote: string }) {
  const router = useRouter();
  const { pending, result, submit } = useSubmit();
  return (
    <form className="mt-4 flex flex-wrap items-center gap-3" onSubmit={submit((data) => updateCorporateRequest(id, data.get("status") as RequestStatus, field(data, "note")), () => router.refresh())}>
      <select name="status" aria-label="Durum" defaultValue={status} className={`${selectClass} w-auto`}>
        {Object.entries(CORPORATE_STATUS_LABELS).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
      </select>
      <Input name="note" aria-label="Ekip notu" placeholder="Ekip notu" defaultValue={adminNote} className="w-auto min-w-56 flex-1" />
      <Button type="submit" variant="outline" className="h-11" disabled={pending}>Kaydet</Button>
      <FormMessage result={result} success="Kaydedildi." />
    </form>
  );
}
