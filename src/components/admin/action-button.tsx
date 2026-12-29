"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";

/** Tek tıkla çalışan yönetici işlemi; isteğe bağlı onay sorar. */
export function ActionButton({ action, confirmText, children, ...props }: { action: () => Promise<{ success: boolean; error?: string } | void>; confirmText?: string } & Omit<React.ComponentProps<typeof Button>, "action" | "onClick">) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();
  return (
    <>
      <Button
        type="button"
        size="sm"
        {...props}
        disabled={pending}
        onClick={() => {
          if (confirmText && !window.confirm(confirmText)) return;
          startTransition(async () => {
            const result = await action().catch(() => ({ success: false, error: "İşlem tamamlanamadı." }));
            setError(result?.success === false ? result.error : undefined);
            router.refresh();
          });
        }}
      >
        {children}
      </Button>
      {error && <span role="alert" className="block text-sm font-medium text-destructive">{error}</span>}
    </>
  );
}
