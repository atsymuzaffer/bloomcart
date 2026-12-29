"use client";

import { useEffect, useRef } from "react";
import { useSession } from "next-auth/react";
import { clearClientData } from "@/lib/client-data";

/** Oturum kapanınca ya da başka hesaba geçilince tarayıcıdaki sepeti ve favorileri temizler. */
export function AuthWatcher() {
  const { data: session, status } = useSession();
  const previousUserId = useRef<string | null>(null);
  const userId = session?.user?.id ?? null;

  useEffect(() => {
    if (status === "loading") return;
    if (previousUserId.current && previousUserId.current !== userId) clearClientData();
    previousUserId.current = userId;
  }, [status, userId]);

  return null;
}
