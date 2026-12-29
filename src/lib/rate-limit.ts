import "server-only";
import { prisma } from "@/lib/prisma";

/**
 * Veritabanı tabanlı sabit pencere sayacı; birden çok sunucuda da ortaktır.
 * Sınır aşıldıysa false döner.
 */
export async function consumeRateLimit(key: string, limit: number, windowSeconds: number): Promise<boolean> {
  const rows = await prisma.$queryRaw<{ count: number }[]>`
    INSERT INTO "RateLimit" ("key", "count", "expiresAt")
    VALUES (${key}, 1, (now() AT TIME ZONE 'UTC') + make_interval(secs => ${windowSeconds}))
    ON CONFLICT ("key") DO UPDATE SET
      "count" = CASE WHEN "RateLimit"."expiresAt" < (now() AT TIME ZONE 'UTC') THEN 1 ELSE "RateLimit"."count" + 1 END,
      "expiresAt" = CASE WHEN "RateLimit"."expiresAt" < (now() AT TIME ZONE 'UTC') THEN EXCLUDED."expiresAt" ELSE "RateLimit"."expiresAt" END
    RETURNING "count"`;
  return Number(rows[0].count) <= limit;
}

export async function clearRateLimit(key: string) {
  await prisma.rateLimit.deleteMany({ where: { key } });
}

export const RATE_LIMIT_MESSAGE = "Çok fazla deneme yapıldı. Lütfen biraz bekleyip tekrar deneyin.";
