import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getStaff } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";
import { hasPermission } from "@/lib/constants/permissions";
import { detectImageExtension, isUnsafeSvg, uploadDir } from "@/lib/uploads";

const MAX_BYTES = 10 * 1024 * 1024;
// Görsel alanı bulunan panel sayfalarının yetkileri
const UPLOAD_PERMISSIONS = [
  "cms.create", "cms.edit", "products.create", "products.edit", "categories.create", "categories.edit",
  "addons.create", "addons.edit", "banners.create", "banners.edit", "menus.edit", "settings.edit",
];

export async function POST(request: NextRequest) {
  const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
  const staff = await getStaff();
  if (!staff || !UPLOAD_PERMISSIONS.some((key) => hasPermission(staff, key))) {
    return fail("Görsel yükleme yetkiniz yok.", 403);
  }
  if (Number(request.headers.get("content-length") ?? 0) > MAX_BYTES + 100_000) {
    return fail("Dosya 10 MB'tan küçük olmalı.", 413);
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    if (!(file instanceof File) || file.size === 0) return fail("Dosya seçilmedi.");
    if (file.size > MAX_BYTES) return fail("Dosya 10 MB'tan küçük olmalı.", 413);

    const bytes = new Uint8Array(await file.arrayBuffer());
    const extension = detectImageExtension(bytes);
    if (!extension) return fail("Yalnızca JPG, PNG, WEBP, GIF, SVG ve ICO görselleri yüklenebilir.");
    if (extension === "svg" && isUnsafeSvg(bytes)) return fail("SVG dosyasında betik veya dış bağlantı olamaz.");

    const originalName = file.name.replace(/\.[^.]+$/, "");
    const slug = originalName
      .toLocaleLowerCase("tr-TR")
      .replace(/ı/g, "i")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "")
      .slice(0, 60);
    const name = `${Date.now()}-${randomBytes(4).toString("hex")}${slug ? `-${slug}` : ""}.${extension}`;
    await mkdir(uploadDir, { recursive: true });
    await writeFile(path.join(uploadDir, name), bytes);

    const url = `/uploads/${name}`;
    const altText = form.get("altText")?.toString().slice(0, 200) || originalName.slice(0, 200);
    const asset = await prisma.mediaAsset.create({
      data: { url, altText, folder: form.get("folder")?.toString().slice(0, 60) || "uploads", format: extension },
    });
    await logAdminAction(staff, "UPLOAD_MEDIA", "MediaAsset", asset.id, { url });
    return NextResponse.json({ success: true, url, altText });
  } catch (error) {
    console.error("Görsel yüklenemedi:", error);
    return fail("Görsel yüklenemedi. Lütfen tekrar deneyin.", 500);
  }
}
