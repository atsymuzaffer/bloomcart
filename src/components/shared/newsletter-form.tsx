"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { subscribeToNewsletter } from "@/lib/actions/newsletter";

export function NewsletterForm() {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  const [done, setDone] = useState<{ couponCode?: string | null }>();

  if (done) {
    return (
      <p role="status" className="rounded-xl bg-white px-5 py-4">
        Kaydınız tamam.{" "}
        {done.couponCode && <>Kupon kodunuz: <strong className="select-all font-semibold text-primary">{done.couponCode}</strong></>}
      </p>
    );
  }
  return (
    <form
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const form = new FormData(event.currentTarget);
        setError(undefined);
        startTransition(async () => {
          const result = await subscribeToNewsletter(String(form.get("email")), form.get("consent") === "on");
          if (result.success) setDone(result);
          else setError(result.error);
        });
      }}
    >
      <div className="flex gap-2">
        <label htmlFor="bulten-eposta" className="sr-only">E-posta adresiniz</label>
        <Input id="bulten-eposta" name="email" type="email" autoComplete="email" placeholder="E-posta adresiniz" className="h-12 rounded-full px-5" />
        <Button type="submit" size="lg" disabled={pending}>{pending ? "Kaydediliyor" : "Kaydol"}</Button>
      </div>
      <label className="mt-3 flex items-start gap-2.5 text-sm text-muted-foreground">
        <input type="checkbox" name="consent" className="mt-0.5 size-4 shrink-0 accent-primary" />
        <span>
          Kampanya ve yenilikler için e-posta almayı kabul ediyorum.{" "}
          <Link href="/gizlilik-politikasi" className="underline underline-offset-4">Aydınlatma metni</Link>
        </span>
      </label>
      {error && <p role="alert" className="mt-2 text-sm font-medium text-destructive">{error}</p>}
    </form>
  );
}
