import { NextRequest, NextResponse } from "next/server";
import { writeFile, mkdir } from "node:fs/promises";
import path from "node:path";
import { auth } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
      return NextResponse.json({ error: "Yetkisiz işlem." }, { status: 401 });
    }

    const formData = await req.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Dosya bulunamadı." }, { status: 400 });
    }

    // Dosya tipini kontrol et
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif", "image/svg+xml", "image/x-icon"];
    if (!allowedTypes.includes(file.type) && !file.name.match(/\.(jpg|jpeg|png|webp|gif|svg|ico)$/i)) {
      return NextResponse.json({ error: "Yalnızca görsel dosyaları (JPG, PNG, WEBP, GIF, SVG, ICO) yüklenebilir." }, { status: 400 });
    }

    // Dosya boyutu kontrolü (Maksimum 10MB)
    if (file.size > 10 * 1024 * 1024) {
      return NextResponse.json({ error: "Dosya boyutu 10MB'dan küçük olmalıdır." }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // uploads klasörünü oluştur
    const uploadDir = path.join(process.cwd(), "public", "uploads");
    await mkdir(uploadDir, { recursive: true });

    // Güvenli ve benzersiz dosya adı oluştur
    const timestamp = Date.now();
    const cleanName = file.name
      .toLowerCase()
      .replace(/[^a-z0-9.]/g, "-")
      .replace(/-+/g, "-");
    const uniqueFileName = `${timestamp}-${cleanName}`;
    const filePath = path.join(uploadDir, uniqueFileName);

    await writeFile(filePath, buffer);

    const publicUrl = `/uploads/${uniqueFileName}`;
    const altText = (formData.get("altText") as string) || file.name.replace(/\.[^/.]+$/, "");
    const folder = (formData.get("folder") as string) || "uploads";
    const format = file.name.split(".").pop() || "jpg";

    try {
      const { prisma } = await import("@/lib/prisma");
      await prisma.mediaAsset.create({
        data: {
          url: publicUrl,
          altText: altText,
          folder: folder,
          format: format,
        },
      });
    } catch (dbErr) {
      console.error("MediaAsset DB creation error:", dbErr);
    }

    return NextResponse.json({ success: true, url: publicUrl, altText });
  } catch (error) {
    console.error("Görsel yükleme hatası:", error);
    return NextResponse.json({ error: "Görsel yüklenirken bir hata oluştu." }, { status: 500 });
  }
}
