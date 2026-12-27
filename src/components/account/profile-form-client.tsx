"use client";

import { useState } from "react";
import Link from "next/link";
import { User, Lock, MapPin, Check, WarningCircle } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { updateProfile, changePassword } from "@/lib/actions/user";

export function ProfileFormClient({
  initialUser,
}: {
  initialUser: {
    name: string;
    email: string;
    phone: string;
  };
}) {
  const [name, setName] = useState(initialUser.name);
  const [phone, setPhone] = useState(initialUser.phone);
  const [profileSaving, setProfileSaving] = useState(false);
  const [profileSuccess, setProfileSuccess] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  // Şifre Değiştirme State
  const [currentPass, setCurrentPass] = useState("");
  const [newPass, setNewPass] = useState("");
  const [newPassConfirm, setNewPassConfirm] = useState("");
  const [passSaving, setPassSaving] = useState(false);
  const [passSuccess, setPassSuccess] = useState(false);
  const [passError, setPassError] = useState<string | null>(null);

  const handleProfileSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError(null);
    setProfileSuccess(false);

    setProfileSaving(true);
    const res = await updateProfile({ name, phone });
    setProfileSaving(false);

    if (res.success) {
      setProfileSuccess(true);
      setTimeout(() => setProfileSuccess(false), 3000);
    } else {
      setProfileError(res.error || "Güncelleme başarısız.");
    }
  };

  const handlePasswordSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setPassError(null);
    setPassSuccess(false);

    if (newPass !== newPassConfirm) {
      setPassError("Yeni şifreler birbiriyle eşleşmiyor.");
      return;
    }

    if (newPass.length < 6) {
      setPassError("Yeni şifre en az 6 karakter olmalıdır.");
      return;
    }

    setPassSaving(true);
    const res = await changePassword({ currentPass, newPass });
    setPassSaving(false);

    if (res.success) {
      setPassSuccess(true);
      setCurrentPass("");
      setNewPass("");
      setNewPassConfirm("");
      setTimeout(() => setPassSuccess(false), 3000);
    } else {
      setPassError(res.error || "Şifre değiştirilemedi.");
    }
  };

  return (
    <div className="grid gap-8 lg:grid-cols-2">
      {/* 1. Profil Bilgileri */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Kişisel Bilgilerim</h3>
            <p className="text-[11px] text-muted-foreground">Ad soyad ve iletişim bilgilerinizi güncelleyin.</p>
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="name" className="text-xs font-bold text-slate-700">Ad Soyad</Label>
            <Input
              id="name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="email" className="text-xs font-bold text-slate-700">E-Posta Adresi (Değiştirilemez)</Label>
            <Input
              id="email"
              disabled
              value={initialUser.email}
              className="rounded-xl bg-slate-50 text-slate-500 font-mono text-xs"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="phone" className="text-xs font-bold text-slate-700">Telefon Numarası</Label>
            <Input
              id="phone"
              type="tel"
              placeholder="05XX XXX XX XX"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl"
            />
          </div>

          {profileError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <WarningCircle className="h-4 w-4 shrink-0" />
              <span>{profileError}</span>
            </div>
          )}

          {profileSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>Profil bilgileriniz başarıyla güncellendi.</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={profileSaving}
            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs h-10"
          >
            {profileSaving ? "Kaydediliyor..." : "Bilgileri Güncelle"}
          </Button>
        </form>

        <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
          <span className="text-xs text-muted-foreground">Kayıtlı teslimat adresleriniz:</span>
          <Button asChild variant="outline" size="sm" className="rounded-xl text-xs gap-1.5 border-slate-200">
            <Link href="/hesabim/adreslerim">
              <MapPin className="h-3.5 w-3.5 text-emerald-700" />
              Adreslerimi Yönet
            </Link>
          </Button>
        </div>
      </div>

      {/* 2. Şifre Değiştirme */}
      <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-2xs space-y-5">
        <div className="flex items-center gap-2.5 pb-4 border-b border-slate-100">
          <div className="h-9 w-9 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center">
            <Lock className="h-5 w-5" />
          </div>
          <div>
            <h3 className="font-heading text-base font-bold text-slate-900">Güvenlik & Şifre Değiştir</h3>
            <p className="text-[11px] text-muted-foreground">Hesap güvenliğiniz için düzenli şifre güncelleyin.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordSubmit} className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="currentPass" className="text-xs font-bold text-slate-700">Mevcut Şifreniz</Label>
            <Input
              id="currentPass"
              type="password"
              required
              value={currentPass}
              onChange={(e) => setCurrentPass(e.target.value)}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPass" className="text-xs font-bold text-slate-700">Yeni Şifre (En az 6 karakter)</Label>
            <Input
              id="newPass"
              type="password"
              required
              value={newPass}
              onChange={(e) => setNewPass(e.target.value)}
              className="rounded-xl"
            />
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="newPassConfirm" className="text-xs font-bold text-slate-700">Yeni Şifre Tekrar</Label>
            <Input
              id="newPassConfirm"
              type="password"
              required
              value={newPassConfirm}
              onChange={(e) => setNewPassConfirm(e.target.value)}
              className="rounded-xl"
            />
          </div>

          {passError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
              <WarningCircle className="h-4 w-4 shrink-0" />
              <span>{passError}</span>
            </div>
          )}

          {passSuccess && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-700 text-xs flex items-center gap-2">
              <Check className="h-4 w-4 shrink-0" />
              <span>Şifreniz başarıyla değiştirildi.</span>
            </div>
          )}

          <Button
            type="submit"
            disabled={passSaving}
            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs h-10"
          >
            {passSaving ? "Değiştiriliyor..." : "Şifreyi Değiştir"}
          </Button>
        </form>
      </div>
    </div>
  );
}
