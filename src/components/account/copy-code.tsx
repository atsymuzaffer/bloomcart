"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";

export function CopyCode({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);
  return (
    <Button size="sm" variant="outline" onClick={() => navigator.clipboard.writeText(code).then(() => setCopied(true), () => {})}>
      {copied ? "Kopyalandı" : "Kodu kopyala"}
    </Button>
  );
}
