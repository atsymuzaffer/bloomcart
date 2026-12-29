import path from "node:path";

/**
 * Yüklenen görsellerin klasörü. Konteynerde kalıcı bir disk bağlamak için
 * UPLOAD_DIR kullanılabilir. Dosyalar /uploads/<ad> adresinden sunulur.
 */
export const uploadDir = process.env.UPLOAD_DIR
  ? path.resolve(process.env.UPLOAD_DIR)
  : path.join(/* turbopackIgnore: true */ process.cwd(), "public", "uploads");

export const IMAGE_TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  gif: "image/gif",
  ico: "image/x-icon",
  svg: "image/svg+xml",
  // Eski yüklemelerde kalan uzantı
  jpeg: "image/jpeg",
};

/** Türü dosya adından değil içeriğinden belirler. Desteklenmiyorsa null. */
export function detectImageExtension(bytes: Uint8Array): string | null {
  const ascii = (start: number, end: number) => String.fromCharCode(...bytes.subarray(start, end));
  const starts = (...signature: number[]) => signature.every((value, index) => bytes[index] === value);
  if (starts(0xff, 0xd8, 0xff)) return "jpg";
  if (starts(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)) return "png";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
  if (ascii(0, 6) === "GIF87a" || ascii(0, 6) === "GIF89a") return "gif";
  if (starts(0x00, 0x00, 0x01, 0x00)) return "ico";

  const text = new TextDecoder().decode(bytes.subarray(0, 1024)).trimStart();
  if (/^(<\?xml[^>]*>\s*)?(<!--[\s\S]*?-->\s*)*(<!DOCTYPE svg[^>]*>\s*)?<svg[\s>]/i.test(text)) return "svg";
  return null;
}

/** SVG içinde çalışabilecek ya da dış kaynağa giden içerik var mı? */
export function isUnsafeSvg(bytes: Uint8Array): boolean {
  const text = new TextDecoder().decode(bytes);
  return /<script|<foreignObject|<iframe|<!ENTITY|\son\w+\s*=|javascript:|href\s*=\s*["']\s*(https?:|\/\/|data:text)/i.test(text);
}
