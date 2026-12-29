"use client";

import { createContext, useContext, useEffect, useOptimistic, useTransition } from "react";
import { mergeFavorites, toggleFavoriteAction } from "@/lib/actions/favorites";
import { useMounted } from "@/hooks/use-mounted";
import { useUIStore } from "@/store/ui-store";

interface FavoritesContextType {
  favorites: string[];
  toggleFavorite: (slug: string) => void;
  isFavorite: (slug: string) => boolean;
}

const FavoritesContext = createContext<FavoritesContextType | null>(null);

const toggle = (slugs: string[], slug: string) =>
  slugs.includes(slug) ? slugs.filter((s) => s !== slug) : [...slugs, slug];

/** serverFavorites: üyenin favorileri; giriş yapılmamışsa null ve liste tarayıcıda tutulur. */
export function FavoritesProvider({
  children,
  serverFavorites,
}: {
  children: React.ReactNode;
  serverFavorites: string[] | null;
}) {
  const mounted = useMounted();
  const guestFavorites = useUIStore((s) => s.favorites);
  const setGuestFavorites = useUIStore((s) => s.setFavorites);
  const [memberFavorites, toggleOptimistic] = useOptimistic(serverFavorites ?? [], toggle);
  const [, startTransition] = useTransition();
  const isMember = serverFavorites !== null;

  // Üye olmadan eklenen favoriler girişten sonra hesaba geçer
  useEffect(() => {
    if (!isMember || guestFavorites.length === 0) return;
    setGuestFavorites([]);
    startTransition(async () => {
      await mergeFavorites(guestFavorites);
    });
  }, [isMember, guestFavorites, setGuestFavorites]);

  const favorites = isMember ? memberFavorites : mounted ? guestFavorites : [];

  const toggleFavorite = (slug: string) => {
    if (!isMember) {
      setGuestFavorites(toggle(guestFavorites, slug));
      return;
    }
    startTransition(async () => {
      toggleOptimistic(slug);
      await toggleFavoriteAction(slug);
    });
  };

  return (
    <FavoritesContext value={{ favorites, toggleFavorite, isFavorite: (slug) => favorites.includes(slug) }}>
      {children}
    </FavoritesContext>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error("useFavorites yalnızca FavoritesProvider içinde kullanılabilir.");
  return context;
}
