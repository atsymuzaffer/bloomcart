import type { NextAuthConfig } from "next-auth";

export const authConfig = {
  pages: {
    signIn: "/giris",
  },
  providers: [],
  callbacks: {
    jwt: ({ token, user }) => {
      if (user) {
        token.role = user.role;
        token.id = user.id;
        token.permissions = (user as any).permissions || [];
        token.isSuperAdmin = (user as any).isSuperAdmin || false;
        token.isActive = (user as any).isActive !== false;
      }
      return token;
    },
    session: ({ session, token }) => {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.role = token.role as "CUSTOMER" | "STAFF" | "ADMIN";
        (session.user as any).permissions = (token.permissions as string[]) || [];
        (session.user as any).isSuperAdmin = Boolean(token.isSuperAdmin);
        (session.user as any).isActive = token.isActive !== false;
      }
      return session;
    },
  },
} satisfies NextAuthConfig;
