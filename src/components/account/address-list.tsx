"use client";

import { useState, useTransition } from "react";
import { Plus, Trash, MapPin } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { createAddress, deleteAddress, type AddressInput } from "@/lib/actions/address";

interface AddressData extends AddressInput {
  id: string;
}

const emptyForm: AddressInput = {
  title: "",
  fullName: "",
  phone: "",
  city: "İstanbul",
  district: "",
  neighborhood: "",
  addressLine: "",
  postalCode: "",
};

export function AddressList({ addresses }: { addresses: AddressData[] }) {
  const [items, setItems] = useState(addresses);
  const [showForm, setShowForm] = useState(addresses.length === 0);
  const [form, setForm] = useState<AddressInput>(emptyForm);
  const [isPending, startTransition] = useTransition();

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const result = await createAddress(form);
      if (result.success) {
        setForm(emptyForm);
        setShowForm(false);
        setItems((prev) => [{ ...form, id: crypto.randomUUID() }, ...prev]);
      }
    });
  };

  const handleDelete = (id: string) => {
    setItems((prev) => prev.filter((a) => a.id !== id));
    startTransition(() => {
      deleteAddress(id);
    });
  };

  return (
    <div className="flex flex-col gap-4">
      {items.map((address) => (
        <div
          key={address.id}
          className="flex items-start justify-between gap-4 rounded-2xl border border-border/60 bg-card p-5"
        >
          <div className="flex gap-3">
            <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-muted-foreground" aria-hidden />
            <div>
              <p className="font-medium">{address.title}</p>
              <p className="text-sm text-muted-foreground">
                {address.fullName} · {address.phone}
              </p>
              <p className="text-sm text-muted-foreground">
                {address.addressLine}, {address.neighborhood ? `${address.neighborhood}, ` : ""}
                {address.district}/{address.city}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleDelete(address.id)}
            aria-label={`${address.title} adresini sil`}
            className="text-muted-foreground hover:text-destructive"
          >
            <Trash className="h-4 w-4" aria-hidden />
          </button>
        </div>
      ))}

      {showForm ? (
        <form
          onSubmit={handleAdd}
          className="flex flex-col gap-4 rounded-2xl border border-border/60 bg-card p-5"
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="title">Adres Başlığı</Label>
              <Input
                id="title"
                placeholder="Ev, İş vb."
                required
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="fullName">Ad Soyad</Label>
              <Input
                id="fullName"
                required
                value={form.fullName}
                onChange={(e) => setForm((f) => ({ ...f, fullName: e.target.value }))}
                className="mt-1.5"
              />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <div>
              <Label htmlFor="phone">Telefon</Label>
              <Input
                id="phone"
                type="tel"
                required
                value={form.phone}
                onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="city">Şehir</Label>
              <Input
                id="city"
                required
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="district">İlçe</Label>
              <Input
                id="district"
                required
                value={form.district}
                onChange={(e) => setForm((f) => ({ ...f, district: e.target.value }))}
                className="mt-1.5"
              />
            </div>
          </div>
          <div>
            <Label htmlFor="addressLine">Açık Adres</Label>
            <Textarea
              id="addressLine"
              required
              value={form.addressLine}
              onChange={(e) => setForm((f) => ({ ...f, addressLine: e.target.value }))}
              className="mt-1.5"
            />
          </div>
          <div className="flex gap-3">
            <Button type="submit" disabled={isPending}>
              {isPending ? "Kaydediliyor..." : "Adresi Kaydet"}
            </Button>
            {items.length > 0 && (
              <Button type="button" variant="ghost" onClick={() => setShowForm(false)}>
                Vazgeç
              </Button>
            )}
          </div>
        </form>
      ) : (
        <Button variant="outline" onClick={() => setShowForm(true)} className="w-fit">
          <Plus className="mr-2 h-4 w-4" aria-hidden />
          Yeni Adres Ekle
        </Button>
      )}
    </div>
  );
}
