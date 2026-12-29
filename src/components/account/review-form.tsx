"use client";

import { useState } from "react";
import Image from "next/image";
import { Star } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Textarea } from "@/components/ui/textarea";
import { field, useSubmit } from "@/hooks/use-submit";
import { submitProductReview } from "@/lib/actions/review";

export function ReviewForm({ product }: { product: { id: string; name: string; image: string | null } }) {
  const [rating, setRating] = useState(0);
  const { pending, result, submit } = useSubmit();
  return (
    <form className="flex gap-5 rounded-2xl border border-border p-5" onSubmit={submit((data) => submitProductReview({ productId: product.id, rating, comment: field(data, "comment") }))}>
      <span className="relative hidden aspect-4/5 w-24 shrink-0 self-start overflow-hidden rounded-lg bg-mist sm:block">{product.image && <Image src={product.image} alt="" fill sizes="96px" className="object-cover" />}</span>
      <div className="flex-1 space-y-3">
        <p className="text-lg font-semibold">{product.name}</p>
        <fieldset className="flex">
          <legend className="sr-only">Puanınız</legend>
          {[1, 2, 3, 4, 5].map((value) => (
            <label key={value} className="cursor-pointer p-1 has-focus-visible:outline-2 has-focus-visible:outline-ring">
              <input type="radio" name="rating" value={value} checked={rating === value} onChange={() => setRating(value)} className="sr-only" />
              <span className="sr-only">{value} yıldız</span>
              <Star className="size-7 text-warning" weight={value <= rating ? "fill" : "regular"} />
            </label>
          ))}
        </fieldset>
        <Textarea name="comment" aria-label="Yorumunuz" maxLength={2000} placeholder="Çiçek nasıldı? Alıcı beğendi mi?" />
        <FormMessage result={result} />
        <Button type="submit" disabled={pending || rating === 0}>Değerlendirmeyi gönder</Button>
      </div>
    </form>
  );
}
