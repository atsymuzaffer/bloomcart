"use client";

import { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { toggleFavoriteAction } from "@/lib/actions/favorites";

interface FavoritesContextType {
  favorites: string[];
  toggleFavorite: (slug: string) => Promise<void>;
  isFavorite: (slug: string) => boolean;
  mounted: boolean;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

export function FavoritesProvider({ 
  children, 
  serverFavorites = [] 
}: { 
  children: ReactNode; 
  serverFavorites?: string[] 
}) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [mounted, setMounted] = useState(false);
  
  const [authFavorites, setAuthFavorites] = useState<string[]>(serverFavorites);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (status === "authenticated") {
      setAuthFavorites(serverFavorites);
    } else {
      setAuthFavorites([]);
    }
  }, [serverFavorites, status, session?.user?.id]);

  const isFavorite = (slug: string) => {
    if (!mounted || status !== "authenticated") return false;
    return authFavorites.includes(slug);
  };

  const toggleFavorite = async (slug: string) => {
    if (status !== "authenticated" || !session?.user) {
      router.push(`/giris?callbackUrl=/urun/${slug}`);
      return;
    }

    setAuthFavorites((prev) => {
      const unique = Array.from(new Set(prev));
      return unique.includes(slug) ? unique.filter((s) => s !== slug) : [...unique, slug];
    });

    await toggleFavoriteAction(slug);
  };

  return (
    <FavoritesContext.Provider value={{ favorites: authFavorites, toggleFavorite, isFavorite, mounted }}>
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites must be used within FavoritesProvider");
  return context;
}
