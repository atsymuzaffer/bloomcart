import type { SubmitResult } from "@/hooks/use-submit";

export function FormMessage({ result, success }: { result: SubmitResult | null; success?: string }) {
  if (!result) return null;
  if (!result.success) return <p role="alert" className="font-medium text-destructive">{result.error ?? "İşlem tamamlanamadı."}</p>;
  const text = result.message ?? success;
  return text ? <p role="status" className="font-medium text-primary">{text}</p> : null;
}
