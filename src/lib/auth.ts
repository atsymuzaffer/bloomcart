import { cache } from "react";
import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { authConfig } from "@/lib/auth.config";
import { clearRateLimit, consumeRateLimit } from "@/lib/rate-limit";
import { getClientIp } from "@/lib/request";

class TooManyAttempts extends CredentialsSignin {
  code = "rate_limited";
}

// Kayıtlı olmayan e-postada da aynı süre harcansın diye karşılaştırılan özet
const DUMMY_HASH = "$2b$12$I3zpDT7NGRYOxFNvNyWGZuBgbQB.HkRxihvtJZfOCrKwwbDh9mKyu";

const getSessionUser = cache((id: string) =>
  prisma.user.findUnique({
    where: { id },
    select: {
      name: true, email: true, role: true, permissions: true,
      isSuperAdmin: true, isActive: true, sessionVersion: true,
    },
  })
);

export const { handlers, signIn, signOut, auth } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt" },
  trustHost: true,
  secret: process.env.AUTH_SECRET,
  callbacks: {
    ...authConfig.callbacks,
    // Rol, yetki ve aktiflik her istekte veritabanından okunur
    jwt: async (params) => {
      const token = authConfig.callbacks.jwt(params);
      if (params.user) return token;

      const user = token.id ? await getSessionUser(token.id) : null;
      if (!user?.isActive || user.sessionVersion !== (token.sessionVersion ?? 0)) return null;
      token.name = user.name;
      token.email = user.email;
      token.role = user.role;
      token.permissions = user.permissions;
      token.isSuperAdmin = user.isSuperAdmin;
      return token;
    },
  },
  providers: [
    Credentials({
      credentials: {
        email: { label: "E-posta", type: "email" },
        password: { label: "Şifre", type: "password" },
      },
      authorize: async (credentials) => {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");
        if (!email || !password) return null;

        const accountKey = `login:${email}`;
        const allowed =
          (await consumeRateLimit(`login-ip:${await getClientIp()}`, 50, 15 * 60)) &&
          (await consumeRateLimit(accountKey, 8, 15 * 60));
        if (!allowed) throw new TooManyAttempts();

        // Eski kayıtlar büyük harfli e-posta içerebilir
        const user = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
        const isValid = await compare(password, user?.passwordHash ?? DUMMY_HASH);
        if (!user?.passwordHash || !user.isActive || !isValid) return null;

        await clearRateLimit(accountKey);
        return {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
          permissions: user.permissions,
          isSuperAdmin: user.isSuperAdmin,
          sessionVersion: user.sessionVersion,
        };
      },
    }),
  ],
});
