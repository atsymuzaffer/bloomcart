"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import {
  MapPin,
  CheckCircle,
  WarningCircle,
  Truck,
  House,
  Trash,
  User,
  Lock,
  ArrowRight,
} from "@phosphor-icons/react/ssr";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useUIStore } from "@/store/ui-store";
import { TURKEY_PROVINCES } from "@/lib/data/turkey-locations";
import { formatCurrency } from "@/lib/format";

export interface DeliveryZoneInfo {
  id: string;
  name: string;
  districts: string[];
  fee: number;
  sameDayCutoffTime: string;
}

export function DistrictSelectorModal({
  deliveryZones = [],
}: {
  deliveryZones?: DeliveryZoneInfo[];
}) {
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;

  const isOpen = useUIStore((s) => s.isDistrictModalOpen);
  const close = useUIStore((s) => s.closeDistrictModal);
  const selectedCity = useUIStore((s) => s.selectedCity);
  const selectedDistrict = useUIStore((s) => s.selectedDistrict);
  const selectedAddressLine = useUIStore((s) => s.selectedAddressLine);
  const setDeliveryLocation = useUIStore((s) => s.setDeliveryLocation);

  const [city, setCity] = useState(selectedCity || "İstanbul");
  const [district, setDistrict] = useState(selectedDistrict || "");
  const [addressLine, setAddressLine] = useState(selectedAddressLine || "");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (selectedCity) setCity(selectedCity);
    if (selectedDistrict) setDistrict(selectedDistrict);
    if (selectedAddressLine) setAddressLine(selectedAddressLine);
  }, [selectedCity, selectedDistrict, selectedAddressLine]);

  const currentCityLocations = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.name === city) || TURKEY_PROVINCES[0],
    [city]
  );

  // İlçe aktif teslimat bölgesine ait mi?
  const matchedZone = useMemo(() => {
    if (!district) return null;
    const fullTarget = `${city} - ${district}`.toLowerCase();
    const simpleTarget = district.toLowerCase();

    return deliveryZones.find((z) =>
      z.districts.some((d) => {
        const lowerD = d.toLowerCase();
        return lowerD === fullTarget || lowerD === simpleTarget;
      })
    );
  }, [deliveryZones, city, district]);

  const handleSaveAddress = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!isAuthenticated) {
      setErrorMessage("Teslimat adresi eklemek ve kaydetmek için lütfen önce üye girişi yapınız.");
      return;
    }

    if (!city) {
      setErrorMessage("Lütfen teslimat yapılacak ili seçin.");
      return;
    }
    if (!district) {
      setErrorMessage("Lütfen teslimat yapılacak ilçeyi seçin.");
      return;
    }

    if (!matchedZone && deliveryZones.length > 0) {
      setErrorMessage(
        `Üzgünüz, girdiğiniz "${city} / ${district}" adresine şu anda çiçek teslimat hizmetimiz bulunmamaktadır. Lütfen teslimat bölgelerimizdeki bir ilçeyi seçiniz.`
      );
      return;
    }

    setDeliveryLocation(city, district, addressLine);
    close();
  };

  const handleClearAddress = () => {
    setDeliveryLocation("", "", "");
    setCity("İstanbul");
    setDistrict("");
    setAddressLine("");
    setErrorMessage(null);
    close();
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className="sm:max-w-xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 bg-white border border-slate-200 shadow-2xl">
        {!isAuthenticated ? (
          /* Giriş Yapmamış Misafir Kullanıcı İçin Engel ve Yönlendirme */
          <div className="py-4 text-center space-y-4">
            <div className="mx-auto h-14 w-14 rounded-2xl bg-amber-50 border border-amber-200 text-amber-600 flex items-center justify-center">
              <Lock className="h-7 w-7" weight="bold" />
            </div>

            <div>
              <h3 className="font-heading text-lg sm:text-xl font-black text-slate-900">
                Teslimat Adresi Eklemek İçin Giriş Yapın
              </h3>
              <p className="mt-1.5 text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
                Adres ekleyebilmek, kayıtlı teslimat noktalarınızı yönetmek ve sipariş bölgenizi belirlemek için lütfen üye girişi yapınız veya ücretsiz hesap oluşturunuz.
              </p>
            </div>

            <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button
                asChild
                onClick={() => close()}
                className="w-full sm:w-auto rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs px-6 py-2.5 shadow-sm gap-2 cursor-pointer"
              >
                <Link href="/giris?callbackUrl=/">
                  <User className="h-4 w-4" />
                  <span>Giriş Yap / Üye Ol</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>

              <Button
                type="button"
                variant="outline"
                onClick={() => close()}
                className="w-full sm:w-auto rounded-xl text-xs px-4"
              >
                Vazgeç
              </Button>
            </div>
          </div>
        ) : (
          /* Giriş Yapmış Kullanıcı İçin Adres Giriş Formu */
          <>
            <DialogHeader>
              <div className="flex items-center gap-2 text-emerald-700 font-bold text-xs uppercase tracking-wider">
                <MapPin className="h-4 w-4" weight="bold" />
                <span>Teslimat Adresi Belirleme</span>
              </div>
              <DialogTitle className="font-heading text-xl font-black text-slate-900">
                {selectedDistrict ? "Teslimat Adresinizi Güncelleyin" : "Teslimat Adresi Ekleyiniz"}
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Siparişinizin hangi bölgeye ulaştırılacağını ve aynı gün teslimat saatlerini görmek için lütfen açık adresinizi giriniz.
              </DialogDescription>
            </DialogHeader>

            {errorMessage && (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 text-xs font-bold text-rose-900 flex items-start gap-2.5">
                <WarningCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" weight="fill" />
                <div className="leading-relaxed">{errorMessage}</div>
              </div>
            )}

            <form onSubmit={handleSaveAddress} className="space-y-4 mt-1">
              <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
                <div className="grid sm:grid-cols-2 gap-4">
                  {/* 1. İl Seçimi */}
                  <div className="space-y-1.5">
                    <Label htmlFor="modal-city" className="text-xs font-bold text-slate-800">
                      1. İl (Şehir) *
                    </Label>
                    <select
                      id="modal-city"
                      value={city}
                      onChange={(e) => {
                        setCity(e.target.value);
                        setDistrict("");
                        setErrorMessage(null);
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                    >
                      {TURKEY_PROVINCES.map((p) => (
                        <option key={p.plate} value={p.name}>
                          {p.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* 2. İlçe Seçimi */}
                  <div className="space-y-1.5">
                    <Label htmlFor="modal-district" className="text-xs font-bold text-slate-800">
                      2. İlçe *
                    </Label>
                    <select
                      id="modal-district"
                      required
                      value={district}
                      onChange={(e) => {
                        setDistrict(e.target.value);
                        setErrorMessage(null);
                      }}
                      className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                    >
                      <option value="" disabled>
                        {city} ilçesini seçin...
                      </option>
                      {currentCityLocations.districts.map((d) => {
                        const fullTarget = `${city} - ${d}`.toLowerCase();
                        const simpleTarget = d.toLowerCase();
                        const zone = deliveryZones.find((z) =>
                          z.districts.some((zd) => {
                            const lzd = zd.toLowerCase();
                            return lzd === fullTarget || lzd === simpleTarget;
                          })
                        );

                        return (
                          <option key={d} value={d}>
                            {d} {zone ? `(${zone.name})` : "(Teslimat Dışı)"}
                          </option>
                        );
                      })}
                    </select>
                  </div>
                </div>

                {/* 3. Açık Adres */}
                <div className="space-y-1.5">
                  <Label htmlFor="modal-addressLine" className="text-xs font-bold text-slate-800">
                    3. Açık Adres / Mahalle / Sokak (Opsiyonel)
                  </Label>
                  <textarea
                    id="modal-addressLine"
                    rows={2}
                    value={addressLine}
                    onChange={(e) => setAddressLine(e.target.value)}
                    placeholder="Örn: Caferağa Mah. Moda Cad. No: 12 Daire: 4"
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden leading-relaxed"
                  />
                </div>

                {/* Eşleşen Bölge Bilgisi */}
                {district && (
                  matchedZone ? (
                    <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-950 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" weight="fill" />
                        <span>
                          <strong>{matchedZone.name}</strong> teslimat bölgesindesiniz.
                        </span>
                      </div>
                      <span className="font-bold text-emerald-800">
                        Aynı Gün Saat {matchedZone.sameDayCutoffTime}&apos;a kadar
                      </span>
                    </div>
                  ) : (
                    <div className="rounded-xl bg-rose-50 border border-rose-200 p-3 text-xs text-rose-900 flex items-center gap-2">
                      <WarningCircle className="h-4 w-4 text-rose-600 shrink-0" weight="fill" />
                      <span>
                        Seçtiğiniz <strong>{city} / {district}</strong> ilçesine şu anda teslimat hizmetimiz bulunmamaktadır.
                      </span>
                    </div>
                  )
                )}
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-slate-200">
                {selectedDistrict ? (
                  <button
                    type="button"
                    onClick={handleClearAddress}
                    className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:text-rose-800 hover:underline cursor-pointer"
                  >
                    <Trash className="h-3.5 w-3.5" />
                    <span>Adresi Sıfırla</span>
                  </button>
                ) : (
                  <div />
                )}

                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => close()}
                    className="rounded-xl text-xs px-4"
                  >
                    Vazgeç
                  </Button>
                  <Button
                    type="submit"
                    className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 shadow-xs cursor-pointer"
                  >
                    Adresi Kaydet & Devam Et
                  </Button>
                </div>
              </div>
            </form>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
