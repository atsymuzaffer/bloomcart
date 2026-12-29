import type { Role } from "@/generated/prisma/client";
import type { DefaultSession } from "next-auth";
import type {} from "@auth/core/jwt";

interface StaffClaims {
  role: Role;
  permissions: string[];
  isSuperAdmin: boolean;
}

export type SessionUser = { id: string } & StaffClaims & NonNullable<DefaultSession["user"]>;

declare module "next-auth" {
  interface Session {
    user: SessionUser;
  }

  interface User extends StaffClaims {
    sessionVersion: number;
  }
}

declare module "@auth/core/jwt" {
  interface JWT extends StaffClaims {
    id: string;
    sessionVersion: number;
  }
}
