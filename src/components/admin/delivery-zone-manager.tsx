"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import {
  Plus,
  Trash,
  PencilSimple,
  MapPin,
  Clock,
  CheckCircle,
  WarningCircle,
  X,
  Buildings,
  MagnifyingGlass,
} from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { formatCurrency } from "@/lib/format";
import { upsertDeliveryZone, deleteDeliveryZone } from "@/lib/actions/admin/delivery-zones";
import { TURKEY_PROVINCES } from "@/lib/data/turkey-locations";

interface ZoneData {
  id: string;
  name: string;
  districts: string[];
  fee: number;
  sameDayCutoffTime: string;
  isActive: boolean;
}

const emptyForm = {
  id: undefined as string | undefined,
  name: "",
  districts: [] as string[],
  fee: 0,
  sameDayCutoffTime: "17:00",
  isActive: true,
};

export function DeliveryZoneManager({ zones }: { zones: ZoneData[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const filteredZones = useMemo(() => {
    if (!search.trim()) return zones;
    const q = search.toLowerCase().trim();
    return zones.filter(
      (z) =>
        z.name.toLowerCase().includes(q) ||
        z.districts.some((d) => d.toLowerCase().includes(q))
    );
  }, [zones, search]);

  // İl / İlçe Seçim UI State
  const [selectedProvinceName, setSelectedProvinceName] = useState("İstanbul");
  const [provinceSearch, setProvinceSearch] = useState("");

  const currentProvince = useMemo(
    () => TURKEY_PROVINCES.find((p) => p.name === selectedProvinceName) || TURKEY_PROVINCES[0],
    [selectedProvinceName]
  );

  // Hangi ilçenin hangi bölgeye ait olduğunu haritala (Çakışma tespiti için)
  const districtZoneMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const zone of zones) {
      if (zone.id === form.id) continue; // Kendi düzenlediği bölgeyi hariç tut
      for (const d of zone.districts) {
        map.set(d.toLowerCase(), zone.name);
      }
    }
    return map;
  }, [zones, form.id]);

  const filteredProvinces = useMemo(() => {
    if (!provinceSearch.trim()) return TURKEY_PROVINCES;
    return TURKEY_PROVINCES.filter((p) =>
      p.name.toLowerCase().includes(provinceSearch.toLowerCase())
    );
  }, [provinceSearch]);

  // İlçe Ekle / Kaldır
  const handleToggleDistrict = (districtName: string) => {
    setErrorMsg(null);
    const fullDistrictName = `${currentProvince.name} - ${districtName}`;
    const simpleDistrictName = districtName;

    // Halihazırda seçili mi?
    const isSelected =
      form.districts.includes(fullDistrictName) ||
      form.districts.includes(simpleDistrictName);

    if (isSelected) {
      setForm((prev) => ({
        ...prev,
        districts: prev.districts.filter(
          (d) => d !== fullDistrictName && d !== simpleDistrictName
        ),
      }));
    } else {
      // Başka bölgede var mı kontrol et
      const existingZone =
        districtZoneMap.get(fullDistrictName.toLowerCase()) ||
        districtZoneMap.get(simpleDistrictName.toLowerCase());

      if (existingZone) {
        setErrorMsg(
          `"${districtName}" ilçesi zaten "${existingZone}" bölgesine atanmıştır! Bir ilçe yalnızca bir bölgeye ait olabilir.`
        );
        return;
      }

      setForm((prev) => ({
        ...prev,
        districts: [...prev.districts, fullDistrictName],
      }));
    }
  };

  // İldeki Tüm İlçeleri Ekle
  const handleAddAllDistrictsOfProvince = () => {
    setErrorMsg(null);
    const addedList: string[] = [];
    const skippedList: { district: string; zone: string }[] = [];

    for (const districtName of currentProvince.districts) {
      const fullDistrictName = `${currentProvince.name} - ${districtName}`;
      const simpleDistrictName = districtName;

      const existingZone =
        districtZoneMap.get(fullDistrictName.toLowerCase()) ||
        districtZoneMap.get(simpleDistrictName.toLowerCase());

      if (existingZone) {
        skippedList.push({ district: districtName, zone: existingZone });
      } else {
        if (!form.districts.includes(fullDistrictName) && !form.districts.includes(simpleDistrictName)) {
          addedList.push(fullDistrictName);
        }
      }
    }

    if (skippedList.length > 0) {
      setErrorMsg(
        `${currentProvince.name} ilindeki bazı ilçeler başka bölgelerde tanımlı olduğu için eklenemedi: ${skippedList
          .map((s) => `${s.district} (${s.zone})`)
          .join(", ")}`
      );
    }

    if (addedList.length > 0) {
      setForm((prev) => ({
        ...prev,
        districts: [...prev.districts, ...addedList],
      }));
    }
  };

  const handleRemoveDistrictChip = (district: string) => {
    setForm((prev) => ({
      ...prev,
      districts: prev.districts.filter((d) => d !== district),
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (form.districts.length === 0) {
      setErrorMsg("Lütfen bu bölgeye en az bir ilçe ekleyin.");
      return;
    }

    setIsSubmitting(true);
    const res = await upsertDeliveryZone({
      id: form.id,
      name: form.name,
      districts: form.districts,
      fee: Number(form.fee),
      sameDayCutoffTime: form.sameDayCutoffTime,
      isActive: form.isActive,
    });

    setIsSubmitting(false);

    if (res.success) {
      setOpen(false);
      setForm(emptyForm);
      router.refresh();
    } else {
      setErrorMsg(res.error || "İşlem sırasında bir hata oluştu.");
    }
  };

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" teslimat bölgesini silmek istediğinize emin misiniz?`)) return;
    await deleteDeliveryZone(id);
    router.refresh();
  };

  const handleEdit = (zone: ZoneData) => {
    setErrorMsg(null);
    setForm({
      id: zone.id,
      name: zone.name,
      districts: zone.districts,
      fee: zone.fee,
      sameDayCutoffTime: zone.sameDayCutoffTime,
      isActive: zone.isActive,
    });
    setOpen(true);
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Arama Barı & Buton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Bölge veya ilçe adı ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
            {filteredZones.length} / {zones.length} Bölge
          </span>
          <Button
            onClick={() => {
              setErrorMsg(null);
              setForm(emptyForm);
              setOpen(true);
            }}
            className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm cursor-pointer"
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Teslimat Bölgesi</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pl-4">Bölge Adı</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Kapsanan İlçeler ({zones.reduce((acc, z) => acc + z.districts.length, 0)} İlçe)</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Kurye Ücreti</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Aynı Gün Kesim Saati</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredZones.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-500 text-xs">
                  Aramanıza uygun teslimat bölgesi bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredZones.map((zone) => (
                <TableRow key={zone.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                  <TableCell className="py-3 pl-4 font-bold text-xs text-slate-900">
                    <div className="flex items-center gap-2.5">
                      <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 border border-blue-200 flex items-center justify-center shrink-0">
                        <MapPin className="h-5 w-5" weight="bold" />
                      </div>
                      <div>
                        <span className="block font-bold text-slate-900">{zone.name}</span>
                        <span className="text-[11px] text-slate-500">{zone.districts.length} ilçe tanımlı</span>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="max-w-[420px]">
                    <div className="flex flex-wrap gap-1 max-h-16 overflow-y-auto py-1">
                      {zone.districts.map((d, i) => (
                        <span
                          key={i}
                          className="rounded-lg bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700"
                        >
                          {d}
                        </span>
                      ))}
                    </div>
                  </TableCell>
                  <TableCell className="font-bold text-xs">
                    {zone.fee === 0 ? (
                      <span className="text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-md">
                        Ücretsiz
                      </span>
                    ) : (
                      <span className="text-slate-900">{formatCurrency(zone.fee)}</span>
                    )}
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-700">
                    <div className="flex items-center gap-1">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>{zone.sameDayCutoffTime}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        zone.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${zone.isActive ? "bg-emerald-600" : "bg-slate-400"}`} />
                      {zone.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => handleEdit(zone)}
                        className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                        title="Bölgeyi Düzenle"
                      >
                        <PencilSimple className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(zone.id, zone.name)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Bölgeyi Sil"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-3xl p-6 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-900">
              {form.id ? "Teslimat Bölgesini Düzenle" : "Yeni Teslimat Bölgesi Oluştur"}
            </DialogTitle>
          </DialogHeader>

          {errorMsg && (
            <div className="rounded-xl bg-rose-50 border border-rose-200 p-3.5 text-xs font-bold text-rose-800 flex items-start gap-2">
              <WarningCircle className="h-5 w-5 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            {/* 1. Temel Bölge Bilgileri */}
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
              <div className="grid sm:grid-cols-3 gap-4">
                <div className="space-y-1.5 sm:col-span-1">
                  <Label htmlFor="zone-name" className="text-xs font-bold text-slate-800">Bölge Adı *</Label>
                  <input
                    id="zone-name"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Örn: İstanbul Anadolu Yakası"
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="zone-fee" className="text-xs font-bold text-slate-800">Kurye Ücreti (₺)</Label>
                  <input
                    id="zone-fee"
                    type="number"
                    min={0}
                    step="1"
                    value={form.fee}
                    onChange={(e) => setForm((f) => ({ ...f, fee: Number(e.target.value) }))}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                  <p className="text-[10px] text-slate-500">0 girilirse Ücretsiz Teslimat olur</p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="zone-cutoff" className="text-xs font-bold text-slate-800">Aynı Gün Sipariş Kesim Saati</Label>
                  <input
                    id="zone-cutoff"
                    type="time"
                    required
                    value={form.sameDayCutoffTime}
                    onChange={(e) => setForm((f) => ({ ...f, sameDayCutoffTime: e.target.value }))}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-2.5 rounded-xl bg-white border border-slate-200">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
                  className="h-4 w-4 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">
                  Bu Teslimat Bölgesini Aktif Tut (Müşteriler Sipariş Verebilsin)
                </span>
              </label>
            </div>

            {/* 2. Türkiye İlleri ve İlçeleri Seçim Alanı */}
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
              <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                <div className="flex items-center gap-2">
                  <Buildings className="h-4 w-4 text-emerald-700" weight="bold" />
                  <span className="text-xs font-bold text-slate-900">
                    Bölgeye İl & İlçe Ekleme (Türkiye Genel Listesi)
                  </span>
                </div>
                <span className="text-[11px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  {form.districts.length} İlçe Seçili
                </span>
              </div>

              {/* İl Seçimi & Arama */}
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <Label className="text-xs font-bold text-slate-800">1. İl Seçin:</Label>
                  <input
                    type="text"
                    value={provinceSearch}
                    onChange={(e) => setProvinceSearch(e.target.value)}
                    placeholder="İl Ara (Örn: İstanbul, Ankara)..."
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900 focus:outline-hidden focus:border-emerald-600 w-48"
                  />
                </div>

                <div className="flex gap-1.5 overflow-x-auto pb-1 max-h-20 flex-wrap">
                  {filteredProvinces.map((p) => (
                    <button
                      key={p.plate}
                      type="button"
                      onClick={() => setSelectedProvinceName(p.name)}
                      className={`px-3 py-1 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                        selectedProvinceName === p.name
                          ? "bg-slate-900 text-white shadow-xs"
                          : "bg-white border border-slate-200 text-slate-700 hover:bg-slate-100"
                      }`}
                    >
                      {p.name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Seçili İlin İlçeleri */}
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="flex items-center justify-between">
                  <Label className="text-xs font-bold text-slate-800">
                    2. {currentProvince.name} İlçeleri:
                  </Label>
                  <button
                    type="button"
                    onClick={handleAddAllDistrictsOfProvince}
                    className="text-xs font-bold text-emerald-700 hover:text-emerald-900 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-1 rounded-xl transition-colors cursor-pointer"
                  >
                    + Bu İlin Tüm İlçelerini Ekle
                  </button>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto p-1 bg-white rounded-xl border border-slate-200">
                  {currentProvince.districts.map((districtName) => {
                    const fullDistrictName = `${currentProvince.name} - ${districtName}`;
                    const simpleDistrictName = districtName;

                    const isSelected =
                      form.districts.includes(fullDistrictName) ||
                      form.districts.includes(simpleDistrictName);

                    const existingZone =
                      districtZoneMap.get(fullDistrictName.toLowerCase()) ||
                      districtZoneMap.get(simpleDistrictName.toLowerCase());

                    return (
                      <button
                        key={districtName}
                        type="button"
                        onClick={() => handleToggleDistrict(districtName)}
                        disabled={!!existingZone && !isSelected}
                        className={`p-2 rounded-xl text-xs text-left font-medium transition-all flex items-center justify-between border ${
                          isSelected
                            ? "bg-emerald-50 text-emerald-900 border-emerald-400 font-bold"
                            : existingZone
                            ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                            : "bg-white text-slate-700 border-slate-200 hover:border-slate-400 cursor-pointer"
                        }`}
                        title={existingZone ? `Bu ilçe zaten "${existingZone}" bölgesine tanımlıdır` : undefined}
                      >
                        <span className="truncate">{districtName}</span>
                        {isSelected ? (
                          <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" weight="fill" />
                        ) : existingZone ? (
                          <span className="text-[9px] text-amber-700 bg-amber-50 px-1 rounded-sm shrink-0 truncate max-w-[70px]">
                            {existingZone}
                          </span>
                        ) : (
                          <Plus className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Seçili İlçelerin Rozetleri */}
              {form.districts.length > 0 && (
                <div className="space-y-1.5 pt-2 border-t border-slate-200">
                  <div className="flex items-center justify-between">
                    <Label className="text-xs font-bold text-slate-800">
                      Bu Bölgeye Tanımlanmış İlçeler:
                    </Label>
                    <button
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, districts: [] }))}
                      className="text-[11px] text-rose-600 hover:underline font-semibold"
                    >
                      Tümünü Temizle
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto p-2 bg-white rounded-xl border border-slate-200">
                    {form.districts.map((d) => (
                      <span
                        key={d}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-slate-100 border border-slate-300 px-2.5 py-1 text-xs font-bold text-slate-800"
                      >
                        <span>{d}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveDistrictChip(d)}
                          className="text-slate-400 hover:text-rose-600 cursor-pointer"
                          title="İlçeyi Kaldır"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                </div>
              )}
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
                disabled={isSubmitting}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 shadow-xs"
              >
                {isSubmitting ? "Kaydediliyor..." : form.id ? "Değişiklikleri Kaydet" : "Bölgeyi Kaydet"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
