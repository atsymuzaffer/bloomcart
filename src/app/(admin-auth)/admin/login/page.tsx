"use client";

import { Suspense, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "next-auth/react";
import { Lock, Envelope, ShieldCheck, WarningCircle, ArrowRight } from "@phosphor-icons/react/ssr";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

function AdminLoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const errorParam = searchParams.get("error");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(
    errorParam === "unauthorized"
      ? "Yönetim paneline erişmek için yetkili bir yönetici hesabı ile giriş yapmalısınız."
      : null
  );
  const [isPending, startTransition] = useTransition();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    startTransition(async () => {
      try {
        const result = await signIn("credentials", {
          email,
          password,
          redirect: false,
        });

        if (result?.error) {
          // Account enumeration koruması: Her zaman genel ve standart hata döndür
          setErrorMessage("E-posta adresi veya parola hatalı.");
        } else {
          router.push("/admin");
          router.refresh();
        }
      } catch (err) {
        console.error("Admin login error:", err);
        setErrorMessage("Giriş yapılırken bir hata oluştu, lütfen tekrar deneyin.");
      }
    });
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 shadow-2xl backdrop-blur-xl">
      {errorMessage && (
        <div className="mb-6 p-4 rounded-xl bg-rose-950/60 border border-rose-800 text-rose-300 text-xs flex items-start gap-2.5">
          <WarningCircle className="h-4 w-4 text-rose-400 shrink-0 mt-0.5" />
          <span>{errorMessage}</span>
        </div>
      )}

      <form onSubmit={handleLogin} className="space-y-5">
        <div className="space-y-1.5">
          <Label className="text-xs font-bold text-slate-300">Yönetici E-Postası</Label>
          <div className="relative">
            <Envelope className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="hello@example.com"
              required
              className="bg-slate-850 border-slate-750 text-white placeholder:text-slate-600 rounded-xl text-xs pl-10 h-10 focus:border-emerald-500 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label className="text-xs font-bold text-slate-300">Parola</Label>
          </div>
          <div className="relative">
            <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
            <Input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••••••"
              required
              className="bg-slate-850 border-slate-750 text-white placeholder:text-slate-600 rounded-xl text-xs pl-10 h-10 focus:border-emerald-500 focus:ring-emerald-500/20"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isPending}
          className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-11 rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
        >
          <span>{isPending ? "Kimlik Doğrulanıyor..." : "Yönetim Paneline Giriş Yap"}</span>
          <ArrowRight className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-8 pt-6 border-t border-slate-800/80 text-center">
        <p className="text-[11px] text-slate-500">
          Bu alan yalnızca yetkili Florist Commerce personeli içindir. Tüm erişim denemeleri IP ve zaman damgasıyla kayıt altına alınmaktadır.
        </p>
      </div>
    </div>
  );
}

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-slate-950 flex flex-col justify-center py-12 sm:px-6 lg:px-8 relative overflow-hidden">
      {/* Arka Plan Deseni */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:24px_24px] opacity-40" />

      <div className="sm:mx-auto sm:w-full sm:max-w-md relative z-10">
        {/* Logo & Başlık */}
        <div className="flex flex-col items-center text-center mb-8">
          <div className="h-12 w-12 rounded-2xl bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mb-3 shadow-lg">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <h2 className="font-heading text-2xl font-black text-white tracking-tight">
            Florist Commerce Backoffice
          </h2>
          <p className="mt-1 text-xs text-slate-400">
            Güvenli Yönetim &amp; Operasyon Paneli
          </p>
        </div>

        {/* Giriş Kartı (Suspense ile sarmalanmış) */}
        <Suspense fallback={<div className="p-8 text-center text-slate-400 text-xs">Yükleniyor...</div>}>
          <AdminLoginForm />
        </Suspense>
      </div>
    </div>
  );
}

