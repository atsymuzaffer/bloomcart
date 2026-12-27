"use client";

import { CldUploadWidget, type CloudinaryUploadWidgetResults } from "next-cloudinary";
import { UploadSimple } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";

const cloudName = process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME;
const uploadPreset = process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET;

export function CloudinaryUploadButton({ onUploaded }: { onUploaded: (url: string) => void }) {
  if (!cloudName || !uploadPreset) {
    return (
      <p className="text-xs text-muted-foreground">
        Görsel yükleme için Cloudinary bulut adı ve upload preset&apos;i .env
        dosyasında tanımlayın; şimdilik görsel URL&apos;lerini elle
        girebilirsiniz.
      </p>
    );
  }

  return (
    <CldUploadWidget
      uploadPreset={uploadPreset}
      onSuccess={(results: CloudinaryUploadWidgetResults) => {
        const info = results.info;
        if (info && typeof info === "object" && "secure_url" in info) {
          onUploaded(info.secure_url as string);
        }
      }}
    >
      {({ open }) => (
        <Button type="button" variant="outline" size="sm" onClick={() => open()}>
          <UploadSimple className="mr-2 h-4 w-4" aria-hidden />
          Cloudinary&apos;e Görsel Yükle
        </Button>
      )}
    </CldUploadWidget>
  );
}
