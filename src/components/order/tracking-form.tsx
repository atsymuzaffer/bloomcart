"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { findOrder } from "@/lib/actions/tracking";

export function TrackingForm({ defaultNumber }: { defaultNumber?: string }) {
  const [state, action, pending] = useActionState(findOrder, null);
  return (
    <form action={action} className="max-w-md space-y-5">
      <Field label="Sipariş numarası" htmlFor="no"><Input id="no" name="no" required defaultValue={state?.no ?? defaultNumber} placeholder="FC-…" autoCapitalize="characters" autoComplete="off" /></Field>
      <Field label="Siparişi veren kişinin telefonu" htmlFor="telefon"><Input id="telefon" name="telefon" defaultValue={state?.telefon} type="tel" inputMode="tel" required placeholder="05XX XXX XX XX" autoComplete="tel" /></Field>
      {state?.error && <p role="alert" className="font-medium text-destructive">{state.error}</p>}
      <Button type="submit" size="lg" disabled={pending}>{pending ? "Aranıyor" : "Siparişi bul"}</Button>
    </form>
  );
}
