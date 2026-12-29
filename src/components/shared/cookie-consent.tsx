"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";

const NAME = "cerez-bilgisi";
const EVENT = "cerez-bilgisi-degisti";

const read = () => document.cookie.includes(`${NAME}=1`);
const subscribe = (callback: () => void) => {
  window.addEventListener(EVENT, callback);
  return () => window.removeEventListener(EVENT, callback);
};

/**
 * Sitede yalnızca zorunlu çerez olduğu için izin değil bilgi verir. Analiz ya da
 * reklam betiği eklenecekse burası reddedilebilen bir onaya çevrilmelidir.
 */
export function CookieNotice() {
  const seen = useSyncExternalStore(subscribe, read, () => true);
  if (seen) return null;
  const close = () => {
    document.cookie = `${NAME}=1; path=/; max-age=${60 * 60 * 24 * 180}; samesite=lax`;
    window.dispatchEvent(new Event(EVENT));
  };
  return (
    <section aria-label="Çerez bilgisi" className="fixed inset-x-3 bottom-20 z-40 flex items-center gap-4 rounded-2xl border border-border bg-white p-4 shadow-xl sm:left-6 sm:right-auto sm:max-w-md lg:bottom-6">
      <p>Yalnızca sepet ve oturum için gereken çerezleri kullanıyoruz. <Link href="/cerez-politikasi" className="underline underline-offset-4">Ayrıntılar</Link></p>
      <Button variant="outline" onClick={close}>Tamam</Button>
    </section>
  );
}
