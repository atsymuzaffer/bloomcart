"use client";

import { useState, useTransition } from "react";

export interface SubmitResult {
  success: boolean;
  error?: string;
  message?: string;
}

/** Form gönderimini, bekleme durumunu ve sunucudan dönen iletiyi yönetir. */
export function useSubmit() {
  const [pending, startTransition] = useTransition();
  const [result, setResult] = useState<SubmitResult | null>(null);

  const submit = (action: (data: FormData) => Promise<SubmitResult>, onSuccess?: (form: HTMLFormElement) => void) =>
    (event: React.FormEvent<HTMLFormElement>) => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      setResult(null);
      startTransition(async () => {
        const response = await action(data).catch((): SubmitResult => ({
          success: false,
          error: "Bağlantı kurulamadı. İnternetinizi kontrol edip tekrar deneyin.",
        }));
        setResult(response);
        if (response.success) onSuccess?.(form);
      });
    };

  return { pending, result, setResult, submit };
}

export const field = (data: FormData, name: string) => String(data.get(name) ?? "").trim();
