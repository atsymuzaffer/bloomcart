import { readFile } from "node:fs/promises";
import path from "node:path";
import { IMAGE_TYPES, uploadDir } from "@/lib/uploads";

/**
 * `next start` yalnızca derleme anında public klasöründe olan dosyaları sunar;
 * panelden sonradan yüklenen görseller buradan okunur.
 */
export async function GET(_request: Request, { params }: { params: Promise<{ name: string }> }) {
  const { name } = await params;
  const type = IMAGE_TYPES[path.extname(name).slice(1).toLowerCase()];
  if (!type || !/^[a-zA-Z0-9][a-zA-Z0-9._-]*$/.test(name)) return new Response(null, { status: 404 });
  try {
    const file = await readFile(path.join(uploadDir, name));
    return new Response(new Uint8Array(file), {
      headers: { "Content-Type": type, "Cache-Control": "public, max-age=31536000, immutable" },
    });
  } catch {
    return new Response(null, { status: 404 });
  }
}
