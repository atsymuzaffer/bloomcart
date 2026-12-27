import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const q = searchParams.get("q")?.trim();

  if (!q) {
    return NextResponse.json({ products: [] });
  }

  try {
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
        OR: [
          { name: { contains: q, mode: "insensitive" } },
          { description: { contains: q, mode: "insensitive" } },
        ],
      },
      take: 6,
      include: {
        category: true,
        images: { orderBy: { order: "asc" }, take: 1 },
        variants: { orderBy: { price: "asc" }, take: 1 },
      },
    });

    const formatted = products.map((p) => ({
      slug: p.slug,
      name: p.name,
      category: p.category.name,
      price: p.variants[0] ? Number(p.variants[0].price) : Number(p.basePrice),
      image: p.images[0]?.url ?? null,
    }));

    return NextResponse.json({ products: formatted });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ products: [] }, { status: 500 });
  }
}
