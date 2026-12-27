"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PencilSimple } from "@phosphor-icons/react/ssr";
import { updateDeliverySlot } from "@/lib/actions/settings";

export function EditDeliverySlotModal({ slot }: { slot: any }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [name, setName] = useState(slot.name || "");
  const [startTime, setStartTime] = useState(slot.startTime || "");
  const [endTime, setEndTime] = useState(slot.endTime || "");
  const [order, setOrder] = useState(slot.order || 1);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await updateDeliverySlot(slot.id, {
        name,
        startTime,
        endTime,
        order: Number(order),
      });

      if (res.success) {
        setOpen(false);
        router.refresh();
      } else {
        alert((res as any).error || "Güncelleme başarısız.");
      }
    } catch (error) {
      console.error(error);
      alert("Bir hata oluştu.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
        title="Saat Aralığını Düzenle"
      >
        <PencilSimple className="h-4 w-4" />
      </button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-900">
              Teslimat Saat Aralığını Düzenle
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
              <div className="space-y-1.5">
                <Label htmlFor={`slot-name-${slot.id}`} className="text-xs font-bold text-slate-800">Saat Dilimi Adı *</Label>
                <input
                  id={`slot-name-${slot.id}`}
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor={`slot-start-${slot.id}`} className="text-xs font-bold text-slate-800">Başlangıç Saati *</Label>
                  <input
                    id={`slot-start-${slot.id}`}
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor={`slot-end-${slot.id}`} className="text-xs font-bold text-slate-800">Bitiş Saati *</Label>
                  <input
                    id={`slot-end-${slot.id}`}
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor={`slot-order-${slot.id}`} className="text-xs font-bold text-slate-800">Sıralama</Label>
                <input
                  id={`slot-order-${slot.id}`}
                  type="number"
                  min={0}
                  value={order}
                  onChange={(e) => setOrder(Number(e.target.value))}
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-xl text-xs px-4"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 shadow-xs"
              >
                {loading ? "Kaydediliyor..." : "Değişiklikleri Kaydet"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
