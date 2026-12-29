"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PencilSimple } from "@phosphor-icons/react";
import { updateBanner } from "@/lib/actions/settings";
import { ImageUploadInput } from "@/components/admin/image-upload-input";

interface Banner { id: string; title: string; subtitle: string | null; desktopImage: string; buttonText: string | null; buttonUrl: string | null; location: string; order: number }

export function EditBannerModal({ banner }: { banner: Banner }) {
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  async function handleUpdate(formData: FormData) {
    setLoading(true);
    try {
      const title = formData.get("title")?.toString() || "";
      const subtitle = formData.get("subtitle")?.toString() || "";
      const desktopImage = formData.get("desktopImage")?.toString() || "";
      const buttonText = formData.get("buttonText")?.toString() || "";
      const buttonUrl = formData.get("buttonUrl")?.toString() || "";
      const location = formData.get("location")?.toString() || "TOP";
      const order = Number(formData.get("order") || "1");

      if (!title || !desktopImage) {
        return;
      }

      const res = await updateBanner(banner.id, {
        title,
        subtitle,
        desktopImage,
        buttonText,
        buttonUrl,
        location,
        order,
      });

      if (res.success) setOpen(false);
    } catch {
      alert("Banner kaydedilemedi. Görsel adresini kontrol edip tekrar deneyin.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="rounded-xl p-2 text-muted-foreground hover:bg-secondary">
          <PencilSimple className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-xl max-h-[88vh] overflow-y-auto rounded-xl p-6">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-foreground">Banner Düzenle</DialogTitle>
        </DialogHeader>
        <form action={handleUpdate} className="space-y-4">
          <div className="space-y-1.5">
            <Label className="text-sm font-bold">Banner Başlığı</Label>
            <Input name="title" required defaultValue={banner.title} className="rounded-xl" />
          </div>
          <div className="space-y-1.5">
            <Label className="text-sm font-bold">Alt Başlık / Açıklama</Label>
            <Input name="subtitle" defaultValue={banner.subtitle || ""} className="rounded-xl" />
          </div>
          <ImageUploadInput
            label="Banner Görseli"
            name="desktopImage"
            defaultValue={banner.desktopImage}
            required
            placeholder="https://... veya dosya yükleyin"
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-bold">Buton Metni</Label>
              <Input name="buttonText" defaultValue={banner.buttonText || ""} className="rounded-xl" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-bold">Yönlendirme Linki</Label>
              <Input name="buttonUrl" defaultValue={banner.buttonUrl || ""} className="rounded-xl" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-bold">Banner Konumu</Label>
              <select
                name="location"
                defaultValue={banner.location || "TOP"}
                className="w-full rounded-xl border border-border p-2 text-sm focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              >
                <option value="TOP">Ana sayfanın üst kısmı</option>
                <option value="BOTTOM">Ana sayfanın alt kısmı</option>
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-sm font-bold">Sıralama</Label>
              <Input name="order" type="number" defaultValue={banner.order} className="rounded-xl" />
            </div>
          </div>
          <div className="flex justify-end pt-4">
            <Button disabled={loading} type="submit" size="sm" className="rounded-xl bg-slate-900 text-white">
              {loading ? "Kaydediliyor..." : "Kaydet"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
