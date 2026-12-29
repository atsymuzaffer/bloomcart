import "server-only";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";

/** Hesap sayfaları için oturumu ister; yoksa girişe yönlendirir. */
export async function requireCustomer(path: string) {
  const session = await auth();
  if (!session?.user) redirect(`/giris?callbackUrl=${encodeURIComponent(path)}`);
  return session.user;
}
