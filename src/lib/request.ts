import "server-only";
import { headers } from "next/headers";

/** Barındırma sağlayıcısının ilettiği istemci adresi. */
export async function getClientIp(): Promise<string> {
  const list = await headers();
  return list.get("x-real-ip") || list.get("x-forwarded-for")?.split(",")[0]?.trim() || "127.0.0.1";
}
