"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { useUIStore } from "@/store/ui-store";
import { useCartStore } from "@/store/cart-store";

/**
 * AuthWatcher:
 * Kullanıcı oturumu kapandığında veya farklı bir hesapla giriş yapıldığında
 * sepeti, favorileri ve localStorage artıklarını temizler.
 * Böylece hesaplar arası sepet/favori karışması %100 engellenir.
 */
export function AuthWatcher() {
  const { data: session, status } = useSession();
  const prevUserIdRef = useRef<string | undefined>(session?.user?.id);
  const prevStatusRef = useRef<string>(status);

  useEffect(() => {
    const prevStatus = prevStatusRef.current;
    const prevUserId = prevUserIdRef.current;
    const currentUserId = session?.user?.id;

    prevStatusRef.current = status;
    prevUserIdRef.current = currentUserId;

    // 1. Çıkış yapıldığında (Authenticated → Unauthenticated)
    if (prevStatus === "authenticated" && status === "unauthenticated") {
      useCartStore.getState().clear();
      useUIStore.getState().clearFavorites();
      try {
        localStorage.removeItem("cicek-sepeti");
        localStorage.removeItem("florist-commerce:guest:ui");
      } catch (e) {}
    }

    // 2. Farklı bir kullanıcı hesabına geçildiğinde (User A → User B)
    if (prevUserId && currentUserId && prevUserId !== currentUserId) {
      useCartStore.getState().clear();
      useUIStore.getState().clearFavorites();
      try {
        localStorage.removeItem("cicek-sepeti");
        localStorage.removeItem("florist-commerce:guest:ui");
      } catch (e) {}
    }
  }, [status, session?.user?.id]);

  return null;
}
