import "server-only";
import { createHash, randomBytes } from "node:crypto";
import { prisma } from "@/lib/prisma";
import type { AuthTokenType } from "@/generated/prisma/enums";

const hashToken = (token: string) => createHash("sha256").update(token).digest("hex");

export const randomToken = () => randomBytes(32).toString("base64url");

/** Tek kullanımlık bağlantı üretir; aynı türdeki eski bağlantılar geçersiz olur. */
export async function createAuthToken(userId: string, type: AuthTokenType, validMinutes: number) {
  const token = randomToken();
  await prisma.$transaction([
    prisma.authToken.deleteMany({ where: { userId, type } }),
    prisma.authToken.create({
      data: { userId, type, tokenHash: hashToken(token), expiresAt: new Date(Date.now() + validMinutes * 60_000) },
    }),
  ]);
  return token;
}

/** Geçerliyse kullanıcı kimliğini döner ve bağlantıyı tüketir. */
export async function consumeAuthToken(token: string, type: AuthTokenType): Promise<string | null> {
  const tokenHash = hashToken(token);
  const { count } = await prisma.authToken.updateMany({
    where: { tokenHash, type, usedAt: null, expiresAt: { gt: new Date() } },
    data: { usedAt: new Date() },
  });
  if (count === 0) return null;
  return (await prisma.authToken.findUnique({ where: { tokenHash } }))?.userId ?? null;
}
