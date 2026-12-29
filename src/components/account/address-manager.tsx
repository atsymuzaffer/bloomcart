"use client";

import { useState, useTransition } from "react";
import { DistrictSelect } from "@/components/shared/district-select";
import { Button } from "@/components/ui/button";
import { CheckboxField } from "@/components/ui/checkbox-field";
import { Field } from "@/components/ui/field";
import { FormMessage } from "@/components/ui/form-message";
import { Input } from "@/components/ui/input";
import { field, useSubmit } from "@/hooks/use-submit";
import { deleteAddress, saveAddress } from "@/lib/actions/address";

export interface AddressData {
  id: string; title: string; fullName: string; phone: string; city: string; district: string;
  neighborhood: string; addressLine: string; isDefault: boolean;
}

export function AddressManager({ addresses }: { addresses: AddressData[] }) {
  const [editing, setEditing] = useState<string | null>(addresses.length === 0 ? "new" : null);
  const [pending, startTransition] = useTransition();
  return (
    <div className="space-y-6">
      {addresses.length > 0 && (
        <ul className="grid gap-4 md:grid-cols-2">
          {addresses.map((address) => editing === address.id ? (
            <li key={address.id} className="md:col-span-2"><AddressForm address={address} onClose={() => setEditing(null)} /></li>
          ) : (
            <li key={address.id} className="flex flex-col rounded-2xl border border-border p-5">
              <p className="text-lg font-semibold">{address.title}{address.isDefault && <span className="ml-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-sm font-medium text-primary">Varsayılan</span>}</p>
              <p className="mt-1">{address.fullName}, {address.phone}</p>
              <p className="flex-1 text-muted-foreground">{[address.neighborhood, address.addressLine, address.district, address.city].filter(Boolean).join(", ")}</p>
              <div className="mt-4 flex gap-2">
                <Button size="sm" variant="outline" onClick={() => setEditing(address.id)}>Düzenle</Button>
                <Button size="sm" variant="ghost" disabled={pending} onClick={() => window.confirm(`"${address.title}" adresi silinsin mi?`) && startTransition(async () => { await deleteAddress(address.id); })}>Sil</Button>
              </div>
            </li>
          ))}
        </ul>
      )}
      {editing === "new" ? <AddressForm onClose={() => setEditing(null)} /> : <Button onClick={() => setEditing("new")}>Yeni adres ekle</Button>}
    </div>
  );
}

function AddressForm({ address, onClose }: { address?: AddressData; onClose: () => void }) {
  const { pending, result, submit } = useSubmit();
  const [location, setLocation] = useState({ city: address?.city ?? "", district: address?.district ?? "" });
  const save = (data: FormData) => saveAddress({
    title: field(data, "title"), fullName: field(data, "fullName"), phone: field(data, "phone"), ...location,
    neighborhood: field(data, "neighborhood"), addressLine: field(data, "addressLine"), isDefault: data.get("isDefault") === "on",
  }, address?.id);
  return (
    <form className="space-y-5 rounded-2xl bg-secondary p-6" onSubmit={submit(save, onClose)}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Adresin adı" htmlFor="title"><Input id="title" name="title" required placeholder="Ev, iş, annem" defaultValue={address?.title} /></Field>
        <Field label="Alıcının adı soyadı" htmlFor="fullName"><Input id="fullName" name="fullName" required defaultValue={address?.fullName} /></Field>
        <Field label="Telefon" htmlFor="phone"><Input id="phone" name="phone" type="tel" required defaultValue={address?.phone} /></Field>
        <Field label="Mahalle" htmlFor="neighborhood"><Input id="neighborhood" name="neighborhood" defaultValue={address?.neighborhood} /></Field>
      </div>
      <DistrictSelect city={location.city} district={location.district} onChange={(city, district) => setLocation({ city, district })} />
      <Field label="Açık adres" htmlFor="addressLine"><Input id="addressLine" name="addressLine" required defaultValue={address?.addressLine} /></Field>
      <CheckboxField name="isDefault" defaultChecked={address?.isDefault}>Varsayılan adresim olsun</CheckboxField>
      <FormMessage result={result} />
      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>Adresi kaydet</Button>
        <Button type="button" variant="ghost" onClick={onClose}>Vazgeç</Button>
      </div>
    </form>
  );
}
