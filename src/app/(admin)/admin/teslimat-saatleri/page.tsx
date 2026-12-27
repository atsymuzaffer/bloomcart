import { prisma } from "@/lib/prisma";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Trash, Plus, Clock, Power } from "@phosphor-icons/react/ssr";
import { createDeliverySlot, deleteDeliverySlot, updateDeliverySlot } from "@/lib/actions/settings";
import { EditDeliverySlotModal } from "@/components/admin/edit-delivery-slot-modal";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export const metadata = { title: "Teslimat Saatleri | Admin Paneli" };
export const dynamic = "force-dynamic";

export default async function AdminDeliverySlotsPage() {
  const slots = await prisma.deliverySlot.findMany({
    orderBy: { order: "asc" },
  });

  async function handleCreateSlot(formData: FormData) {
    "use server";
    const name = formData.get("name")?.toString() || "";
    const startTime = formData.get("startTime")?.toString() || "";
    const endTime = formData.get("endTime")?.toString() || "";
    const order = Number(formData.get("order") || "1");

    if (!name || !startTime || !endTime) return;

    await createDeliverySlot({
      name,
      startTime,
      endTime,
      order,
      isAvailable: true,
    });
  }

  async function handleToggleSlot(id: string, current: boolean) {
    "use server";
    await updateDeliverySlot(id, { isAvailable: !current });
  }

  async function handleDelete(id: string) {
    "use server";
    await deleteDeliverySlot(id);
  }

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-slate-900">Teslimat Saat Dilimleri Yönetimi</h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Sipariş aşamasında müşterilerin seçebileceği teslimat saat aralıklarını (09:00-12:00 vb.) ve aktiflik durumlarını buradan ayarlayabilirsiniz.
        </p>
      </div>

      {/* Yeni Slot Ekle Kartı */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <h3 className="text-xs font-bold text-slate-900 mb-3 flex items-center gap-1.5">
          <Plus className="h-4 w-4 text-emerald-700" weight="bold" />
          <span>Yeni Teslimat Saat Aralığı Ekle</span>
        </h3>

        <form action={handleCreateSlot} className="space-y-4">
          <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
            <div className="grid sm:grid-cols-4 gap-4">
              <div className="sm:col-span-2 space-y-1.5">
                <Label htmlFor="slot-name" className="text-xs font-bold text-slate-800">Saat Dilimi Adı *</Label>
                <input
                  id="slot-name"
                  name="name"
                  required
                  placeholder="Örn: 09:00 - 12:00 (Sabah Teslimatı)"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slot-start" className="text-xs font-bold text-slate-800">Başlangıç Saati *</Label>
                <input
                  id="slot-start"
                  name="startTime"
                  type="time"
                  required
                  defaultValue="09:00"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                />
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="slot-end" className="text-xs font-bold text-slate-800">Bitiş Saati *</Label>
                <input
                  id="slot-end"
                  name="endTime"
                  type="time"
                  required
                  defaultValue="12:00"
                  className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <Button type="submit" className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2 shadow-xs">
              Saat Aralığını Kaydet
            </Button>
          </div>
        </form>
      </div>

      {/* Saat Aralıkları Tablosu */}
      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pl-4">Saat Dilimi Adı</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Zaman Aralığı</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Sıralama</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {slots.length === 0 ? (
              <TableRow>
                <TableCell colSpan={5} className="text-center py-12 text-slate-500 text-xs">
                  Henüz tanımlanmış teslimat saat dilimi bulunmuyor.
                </TableCell>
              </TableRow>
            ) : (
              slots.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-purple-50 text-purple-700 border border-purple-200 flex items-center justify-center shrink-0">
                        <Clock className="h-5 w-5" weight="bold" />
                      </div>
                      <span className="font-bold text-xs text-slate-900">
                        {s.name}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-mono font-bold text-slate-800">
                    <span className="bg-slate-100 px-2 py-1 rounded-md">
                      {s.startTime} – {s.endTime}
                    </span>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 font-semibold">
                    #{s.order}
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        s.isAvailable
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${s.isAvailable ? "bg-emerald-600" : "bg-slate-400"}`} />
                      {s.isAvailable ? "Siparişe Açık" : "Kapalı"}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <form action={handleToggleSlot.bind(null, s.id, s.isAvailable)} className="inline-block">
                        <button
                          type="submit"
                          className={`p-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
                            s.isAvailable ? "text-amber-700 hover:bg-amber-50" : "text-emerald-700 hover:bg-emerald-50"
                          }`}
                          title={s.isAvailable ? "Siparişe Kapat" : "Siparişe Aç"}
                        >
                          <Power className="h-4 w-4" />
                        </button>
                      </form>

                      <EditDeliverySlotModal slot={s} />

                      <form action={handleDelete.bind(null, s.id)} className="inline-block">
                        <button
                          type="submit"
                          className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title="Saat Dilimini Sil"
                        >
                          <Trash className="h-4 w-4" />
                        </button>
                      </form>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
