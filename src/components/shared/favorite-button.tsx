"use client";

import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { AnimatedHeart } from "@/components/ui/animated-icons";
import { useFavorites } from "@/components/shared/favorites-provider";

export function FavoriteButton({ slug }: { slug: string }) {
  const router = useRouter();
  const { data: session, status } = useSession();
  const isAuthenticated = status === "authenticated" && !!session?.user;
  const { toggleFavorite, isFavorite, mounted } = useFavorites();

  const activeFav = isAuthenticated && mounted && isFavorite(slug);

  return (
    <button
      type="button"
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        if (!isAuthenticated) {
          router.push(`/giris?callbackUrl=/urun/${slug}`);
          return;
        }
        if (mounted) toggleFavorite(slug);
      }}
      aria-label="Favorilere ekle"
      className={`al-icon-wrapper absolute right-2 top-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-white/95 shadow-md transition-all duration-200 hover:scale-110 active:scale-90 cursor-pointer ${
        activeFav ? "text-rose-600 ring-2 ring-rose-100" : "text-slate-400 hover:text-rose-500"
      }`}
    >
      <AnimatedHeart
        className={`h-5 w-5 ${activeFav ? "fill-rose-600 text-rose-600" : ""}`}
      />
    </button>
  );
}
