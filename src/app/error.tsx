"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => console.error(error), [error]);
  return (
    <div className="mx-auto max-w-xl px-4 py-24">
      <h1 className="font-heading text-4xl font-semibold">Bu sayfayı açamadık</h1>
      <p className="mt-3 text-lg text-muted-foreground">Sepetiniz duruyor. Sayfayı yeniden deneyin, olmazsa birkaç dakika sonra tekrar gelin.{error.digest && ` Hata kodu: ${error.digest}`}</p>
      <div className="mt-8 flex gap-3">
        <Button size="lg" onClick={reset}>Yeniden dene</Button>
        <Button size="lg" variant="outline" asChild><Link href="/">Mağazaya dön</Link></Button>
      </div>
    </div>
  );
}
