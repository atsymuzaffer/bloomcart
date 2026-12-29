"use client";

import { useState } from "react";
import { DistrictSelect } from "@/components/shared/district-select";
import { useStoreConfig } from "@/components/shared/store-provider";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { findZone } from "@/lib/commerce/pricing";
import { formatCurrency } from "@/lib/format";
import { useUIStore } from "@/store/ui-store";

export function DistrictSelectorModal() {
  const isOpen = useUIStore((s) => s.isDistrictModalOpen);
  const close = useUIStore((s) => s.closeDistrictModal);
  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-xl font-semibold">Çiçek nereye gidecek?</DialogTitle>
          <DialogDescription className="text-base">Teslimat ücretini ve bugüne yetişip yetişmeyeceğini hemen görün.</DialogDescription>
        </DialogHeader>
        <LocationForm />
      </DialogContent>
    </Dialog>
  );
}

function LocationForm() {
  const { zones } = useStoreConfig();
  const savedCity = useUIStore((s) => s.city);
  const savedDistrict = useUIStore((s) => s.district);
  const setDeliveryLocation = useUIStore((s) => s.setDeliveryLocation);
  const [place, setPlace] = useState({ city: savedCity, district: savedDistrict });
  const zone = findZone(zones, place.city, place.district);

  if (zones.length === 0) return <p>Teslimat bölgeleri henüz tanımlanmadı. Lütfen bizi arayın.</p>;
  return (
    <form
      className="space-y-5 text-base"
      onSubmit={(event) => {
        event.preventDefault();
        if (zone) setDeliveryLocation(place.city, place.district);
      }}
    >
      <DistrictSelect idPrefix="yer" city={place.city} district={place.district} onChange={(city, district) => setPlace({ city, district })} />
      {zone && (
        <p className="rounded-lg bg-emerald-50 px-4 py-3">
          Teslimat ücreti {zone.fee > 0 ? formatCurrency(zone.fee) : "yok"}. Aynı gün için son sipariş saati {zone.sameDayCutoffTime}.
        </p>
      )}
      <Button type="submit" size="lg" className="w-full" disabled={!zone}>Teslimat yerini kaydet</Button>
    </form>
  );
}
