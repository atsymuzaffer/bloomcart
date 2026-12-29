"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { AdminTable, cellClass } from "@/components/admin/page-header";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { field, useSubmit } from "@/hooks/use-submit";
import { createDeliverySlot, deleteDeliverySlot, updateDeliverySlot } from "@/lib/actions/settings";

interface Slot { id: string; name: string; startTime: string; endTime: string; maxCapacity: number; isAvailable: boolean; order: number }

export function DeliverySlotManager({ slots, canEdit }: { slots: Slot[]; canEdit: boolean }) {
  const router = useRouter();
  const [busy, startTransition] = useTransition();
  const [editing, setEditing] = useState<Slot | "new" | null>(null);
  const run = (action: () => Promise<unknown>) => startTransition(async () => { await action(); router.refresh(); });
  return (
    <div className="space-y-5">
      <AdminTable head={["Saat", "Ad", "Günlük sınır", "Siparişe açık", ""]} empty={slots.length === 0 && "Saat aralığı yok. Eklemeden müşteriler sipariş veremez."}>
        {slots.map((slot) => (
          <tr key={slot.id}>
            <td className={`${cellClass} font-semibold tabular-nums`}>{slot.startTime} – {slot.endTime}</td>
            <td className={cellClass}>{slot.name}</td>
            <td className={cellClass}>{slot.maxCapacity} sipariş</td>
            <td className={cellClass}><Switch aria-label={`${slot.startTime} açık`} checked={slot.isAvailable} disabled={!canEdit || busy} onCheckedChange={(isAvailable) => run(() => updateDeliverySlot(slot.id, { isAvailable }))} /></td>
            <td className={`${cellClass} text-right`}>{canEdit && <><Button size="sm" variant="outline" onClick={() => setEditing(slot)}>Düzenle</Button> <Button size="sm" variant="ghost" disabled={busy} onClick={() => window.confirm("Saat aralığı silinsin mi? Verilmiş siparişler etkilenmez.") && run(() => deleteDeliverySlot(slot.id))}>Sil</Button></>}</td>
          </tr>
        ))}
      </AdminTable>
      {canEdit && (editing ? <SlotForm key={editing === "new" ? "new" : editing.id} slot={editing === "new" ? undefined : editing} nextOrder={slots.length + 1} onClose={() => { setEditing(null); router.refresh(); }} /> : <Button onClick={() => setEditing("new")}>Saat aralığı ekle</Button>)}
    </div>
  );
}

function SlotForm({ slot, nextOrder, onClose }: { slot?: Slot; nextOrder: number; onClose: () => void }) {
  const { pending, result, submit } = useSubmit();
  const save = (data: FormData) => {
    const values = { name: field(data, "name"), startTime: field(data, "startTime"), endTime: field(data, "endTime"), maxCapacity: Number(data.get("maxCapacity")), order: Number(data.get("order")) };
    return slot ? updateDeliverySlot(slot.id, values) : createDeliverySlot(values);
  };
  return (
    <form className="space-y-5 rounded-xl border border-border bg-white p-6" onSubmit={submit(save, onClose)}>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <Field label="Başlangıç" htmlFor="startTime"><Input id="startTime" name="startTime" type="time" required defaultValue={slot?.startTime ?? "09:00"} /></Field>
        <Field label="Bitiş" htmlFor="endTime"><Input id="endTime" name="endTime" type="time" required defaultValue={slot?.endTime ?? "12:00"} /></Field>
        <Field label="Ad" htmlFor="slot-name"><Input id="slot-name" name="name" required placeholder="Sabah" defaultValue={slot?.name} /></Field>
        <Field label="Günlük sipariş sınırı" htmlFor="maxCapacity"><Input id="maxCapacity" name="maxCapacity" type="number" min={1} required defaultValue={slot?.maxCapacity ?? 50} /></Field>
        <Field label="Sıra" htmlFor="order"><Input id="order" name="order" type="number" min={0} required defaultValue={slot?.order ?? nextOrder} /></Field>
      </div>
      <FormMessage result={result} />
      <div className="flex gap-2"><Button type="submit" disabled={pending}>Kaydet</Button><Button type="button" variant="ghost" onClick={onClose}>Vazgeç</Button></div>
    </form>
  );
}
