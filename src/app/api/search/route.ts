import { NextRequest, NextResponse } from "next/server";
import { getSearchWhere, listProducts } from "@/lib/data/catalog";

export interface SearchResult {
  slug: string;
  name: string;
  price: number;
  image: string | null;
}

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q")?.trim() ?? "";
  if (query.length < 2) return NextResponse.json({ products: [] });
  const { products } = await listProducts(getSearchWhere(query), { sort: "onerilen", flowers: [], inStock: false, page: 1 });
  const results: SearchResult[] = products.slice(0, 6).map(({ slug, name, price, image }) => ({ slug, name, price, image }));
  return NextResponse.json({ products: results });
}
