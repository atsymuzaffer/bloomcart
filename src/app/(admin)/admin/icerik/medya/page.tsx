import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata = {
  title: "Medya Kütüphanesi | Florist Commerce Admin",
};

export default async function MediaPage() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    redirect("/admin/login");
  }

  const media = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">Medya Kütüphanesi</h1>
        <p className="text-muted-foreground mt-2">
          Ürün ve banner görsellerini buradan yönetebilir, yeni görsel yükleyebilirsiniz.
        </p>
      </div>

      <MediaLibrary initialMedia={media} />
    </div>
  );
}
