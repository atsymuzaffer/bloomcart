import { requirePagePermission } from "@/lib/authz";
import { PageHeader } from "@/components/admin/page-header";
import { prisma } from "@/lib/prisma";
import { MediaLibrary } from "@/components/admin/media-library";

export const metadata = { title: "Görseller" };

export default async function MediaPage() {
  await requirePagePermission("cms.view");

  const media = await prisma.mediaAsset.findMany({
    orderBy: { createdAt: "desc" },
  });

  return (
    <div>
      <PageHeader title="Görseller" text="Yüklediğiniz tüm görseller." />

      <MediaLibrary initialMedia={media} />
    </div>
  );
}
