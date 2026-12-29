"use client";

import { useStoreConfig } from "@/components/shared/store-provider";
import { TURKEY_PROVINCES } from "@/lib/data/turkey-locations";
import { findZone } from "@/lib/commerce/pricing";
import { cn } from "@/lib/utils";

export const selectClass =
  "h-11 w-full rounded-lg border border-input bg-white px-3 text-base outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30 disabled:opacity-60 aria-invalid:border-destructive";

/** Teslimat bölgesi tanımlı illeri listenin başına alır, bölge dışı ilçeleri seçtirmez. */
export function DistrictSelect({
  city,
  district,
  onChange,
  idPrefix = "teslimat",
  invalid,
  onlyServed = true,
}: {
  city: string;
  district: string;
  onChange: (city: string, district: string) => void;
  idPrefix?: string;
  invalid?: boolean;
  onlyServed?: boolean;
}) {
  const { zones } = useStoreConfig();
  const served = TURKEY_PROVINCES.map((province) => ({
    name: province.name,
    districts: province.districts.map((name) => ({ name, isServed: Boolean(findZone(zones, province.name, name)) })),
  }));
  const provinces = onlyServed ? served.filter((p) => p.districts.some((d) => d.isServed)) : served;
  const current = provinces.find((p) => p.name === city);

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor={`${idPrefix}-il`} className="mb-1.5 block text-sm font-medium">İl</label>
        <select id={`${idPrefix}-il`} value={current ? city : ""} onChange={(e) => onChange(e.target.value, "")} className={selectClass}>
          <option value="" disabled>İl seçin</option>
          {provinces.map((p) => <option key={p.name}>{p.name}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor={`${idPrefix}-ilce`} className="mb-1.5 block text-sm font-medium">İlçe</label>
        <select id={`${idPrefix}-ilce`} value={district} disabled={!current} aria-invalid={invalid} onChange={(e) => onChange(city, e.target.value)} className={cn(selectClass)}>
          <option value="" disabled>İlçe seçin</option>
          {current?.districts.map((d) => (
            <option key={d.name} value={d.name} disabled={onlyServed && !d.isServed}>
              {d.name}{onlyServed && !d.isServed ? " (teslimat yok)" : ""}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
