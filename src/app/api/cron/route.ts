import { timingSafeEqual } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { expireStaleOrders } from "@/lib/commerce/orders";
import { notifyStockAlerts, sendDueReminders } from "@/lib/notifications";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

function isAuthorized(request: NextRequest) {
  const secret = process.env.CRON_SECRET;
  if (!secret) return false;
  const given = Buffer.from(request.headers.get("authorization") ?? "");
  const expected = Buffer.from(`Bearer ${secret}`);
  return given.length === expected.length && timingSafeEqual(given, expected);
}

/**
 * Zamanlanmış işler. 10-15 dakikada bir çağrılmalı:
 * curl -H "Authorization: Bearer $CRON_SECRET" https://site/api/cron
 */
export async function GET(request: NextRequest) {
  if (!isAuthorized(request)) return NextResponse.json({ error: "Yetkisiz" }, { status: 401 });

  const jobs = { expiredOrders: expireStaleOrders, reminders: sendDueReminders, stockAlerts: notifyStockAlerts };
  const result: Record<string, number | string> = {};
  for (const [name, job] of Object.entries(jobs)) {
    try {
      result[name] = await job();
    } catch (error) {
      console.error(`Zamanlanmış iş başarısız (${name}):`, error);
      result[name] = "error";
    }
  }
  const now = new Date();
  await prisma.rateLimit.deleteMany({ where: { expiresAt: { lt: now } } });
  await prisma.authToken.deleteMany({ where: { expiresAt: { lt: now } } });
  return NextResponse.json(result, { status: Object.values(result).includes("error") ? 500 : 200 });
}
