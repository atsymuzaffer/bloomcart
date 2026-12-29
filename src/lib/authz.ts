import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { hasPermission } from "@/lib/constants/permissions";
import type { SessionUser } from "@/types/next-auth";

/**
 * Yönetim panelinin tek yetki kapısı. `auth()` her çağrıda kullanıcıyı
 * veritabanından tazelediği için yetkisi alınan personel hemen durdurulur.
 */
export async function getStaff(): Promise<SessionUser | null> {
  const user = (await auth())?.user;
  return user && (user.role === "ADMIN" || user.role === "STAFF") ? user : null;
}

/** Server action ve route handler'lar için. */
export async function requirePermission(permission: string | string[]): Promise<SessionUser> {
  const user = await getStaff();
  const keys = Array.isArray(permission) ? permission : [permission];
  if (!user || !keys.some((key) => hasPermission(user, key))) {
    throw new Error("Bu işlem için yetkiniz yok.");
  }
  return user;
}

/** Yönetim sayfaları için: yetkisi olmayanı panele geri gönderir. */
export async function requirePagePermission(permission: string): Promise<SessionUser> {
  const user = await getStaff();
  if (!user) redirect("/admin/login");
  if (!hasPermission(user, permission)) redirect("/admin?yetki=yok");
  return user;
}
