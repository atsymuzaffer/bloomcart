"use client";

import { Button } from "@/components/ui/button";

export function PrintButton() {
  return <Button size="lg" className="print:hidden" onClick={() => window.print()}>Yazdır</Button>;
}
