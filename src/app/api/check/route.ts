import { NextResponse } from "next/server";
import { getHomepageCategories } from "@/lib/data/catalog";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const cats = await prisma.category.findMany({ where: { showOnHomepage: true } });
  return NextResponse.json({ ok: true, count: cats.length });
}
