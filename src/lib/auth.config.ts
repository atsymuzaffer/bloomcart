import type { NextAuthConfig } from "next-auth";

/**
 * Proxy ile paylaşılan, veritabanı kullanmayan yapılandırma. Proxy yalnızca
 * yönlendirme yapar; asıl yetki denetimi `auth.ts` ve `authz.ts` içindedir.
 */
export const authConfig = {
  pages: {
    signIn: "/giris",
  },
  providers: [],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        token.id = user.id as string;
        token.role = user.role;
        token.permissions = user.permissions;
        token.isSuperAdmin = user.isSuperAdmin;
        token.sessionVersion = user.sessionVersion;
      }
      return token;
    },
    session: ({ session, token }) => {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.permissions = token.permissions ?? [];
      session.user.isSuperAdmin = token.isSuperAdmin ?? false;
      return session;
    },
  },
} satisfies NextAuthConfig;
