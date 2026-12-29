/**
 * Excel'in Türkçe sürümünde açılan CSV (BOM + noktalı virgül). Müşterinin yazdığı
 * "=...", "+..." gibi metinler formül olarak çalışmasın diye tırnakla başlatılır.
 */
export function toCsv(header: string[], rows: (string | number | null | undefined)[][]): string {
  const cell = (value: string | number | null | undefined) => {
    const text = String(value ?? "");
    const safe = typeof value === "string" && /^[=+\-@\t\r]/.test(text) ? `'${text}` : text;
    return `"${safe.replace(/"/g, '""')}"`;
  };
  return "\uFEFF" + [header, ...rows].map((row) => row.map(cell).join(";")).join("\r\n");
}
