import { z } from "zod";

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.string().email("Geçerli bir e-posta adresi yazın.").max(200));

/** bcrypt yalnızca ilk 72 baytı kullanır; daha uzunu sessizce kesilmesin. */
export const passwordSchema = z
  .string()
  .min(8, "Şifre en az 8 karakter olmalı.")
  .refine((value) => new TextEncoder().encode(value).length <= 72, "Şifre çok uzun.");

/** Tam adres ya da siteye yüklenmiş dosya ("/uploads/…"). */
export const imageUrlSchema = z
  .string()
  .trim()
  .max(1000)
  .refine((value) => /^\/(?!\/)/.test(value) || /^https?:\/\/[^\s]+$/i.test(value), "Geçerli bir görsel adresi girin.");

export const slugSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(2, "Bağlantı adı en az 2 karakter olmalı.")
  .max(160)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Bağlantı adında yalnızca küçük harf, rakam ve tire kullanın.");
