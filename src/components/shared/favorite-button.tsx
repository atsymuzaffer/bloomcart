"use client";

import { Heart } from "@phosphor-icons/react/ssr";
import { useFavorites } from "@/components/shared/favorites-provider";
import { cn } from "@/lib/utils";

export function FavoriteButton({ slug, name, className }: { slug: string; name: string; className?: string }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  const active = isFavorite(slug);
  return (
    <button
      type="button"
      onClick={() => toggleFavorite(slug)}
      aria-pressed={active}
      aria-label={`${name}: favorilere ekle`}
      className={cn("grid size-10 place-items-center rounded-full bg-white text-slate-700 hover:text-accent", active && "text-accent", className)}
    >
      <Heart className="size-5" weight={active ? "fill" : "regular"} />
    </button>
  );
}
