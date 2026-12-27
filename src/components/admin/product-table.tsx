"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { formatCurrency } from "@/lib/format";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import {
  PencilSimple,
  Trash,
  ArrowSquareOut,
  Flower,
  Star,
  Globe,
  MagnifyingGlass,
  Plus,
} from "@phosphor-icons/react/ssr";
import { deleteProduct } from "@/lib/actions/admin/products";

interface ProductItem {
  id: string;
  name: string;
  slug: string;
  basePrice: any;
  isActive: boolean;
  isFeatured: boolean;
  showOnHomepage: boolean;
  category: {
    name: string;
  };
  images: {
    url: string;
  }[];
  variants: {
    stock: number;
  }[];
}

export function ProductTable({ products }: { products: ProductItem[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const filteredProducts = products.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (
      p.name.toLowerCase().includes(q) ||
      p.slug.toLowerCase().includes(q) ||
      p.category.name.toLowerCase().includes(q)
    );
  });

  const handleDelete = async (id: string, name: string) => {
    if (!confirm(`"${name}" ürününü silmek istediğinize emin misiniz?`)) return;

    setDeletingId(id);
    try {
      const res = await deleteProduct(id);
      if (!res.success) {
        alert(res.error || "Ürün silinemedi.");
      } else {
        router.refresh();
      }
    } catch (err) {
      console.error(err);
      alert("Bir hata oluştu.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Arama Barı & Buton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Ürün adı, kategori veya slug ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
            {filteredProducts.length} / {products.length} Ürün
          </span>
          <Button asChild className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm">
            <Link href="/admin/urunler/yeni">
              <Plus className="h-4 w-4" weight="bold" />
              <span>Yeni Ürün Ekle</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-slate-800 text-xs py-3.5 pl-4">Ürün</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Kategori</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Fiyat</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Toplam Stok</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-slate-800 text-xs py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredProducts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-12 text-slate-500 text-xs">
                  Aramanıza uygun ürün bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredProducts.map((product) => {
              const totalStock = product.variants.reduce((s, v) => s + v.stock, 0);
              const thumb = product.images[0]?.url;

              return (
                <TableRow key={product.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                  {/* Görsel ve İsim */}
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-12 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        {thumb ? (
                          <Image src={thumb} alt={product.name} fill unoptimized className="object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-slate-400">
                            <Flower className="h-6 w-6" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0">
                        <Link
                          href={`/admin/urunler/${product.id}`}
                          className="font-bold text-xs text-slate-900 hover:text-emerald-700 transition-colors block truncate max-w-[260px]"
                        >
                          {product.name}
                        </Link>
                        <div className="flex flex-wrap items-center gap-1.5 mt-1">
                          {product.isFeatured && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-black bg-amber-50 text-amber-800 border border-amber-200 px-1.5 py-0.2 rounded-md">
                              <Star className="h-2.5 w-2.5" weight="fill" />
                              Öne Çıkan
                            </span>
                          )}
                          {product.showOnHomepage && (
                            <span className="inline-flex items-center gap-0.5 text-[10px] font-black bg-purple-50 text-purple-800 border border-purple-200 px-1.5 py-0.2 rounded-md">
                              <Globe className="h-2.5 w-2.5" />
                              Vitrin
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Kategori */}
                  <TableCell className="text-xs text-slate-700 font-medium">
                    <span className="bg-slate-100 px-2 py-1 rounded-lg text-[11px] font-semibold text-slate-800 border border-slate-200">
                      {product.category.name}
                    </span>
                  </TableCell>

                  {/* Fiyat */}
                  <TableCell className="text-xs font-black text-slate-900 tabular-nums">
                    {formatCurrency(Number(product.basePrice))}
                  </TableCell>

                  {/* Stok */}
                  <TableCell className="text-xs font-semibold tabular-nums">
                    <span
                      className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        totalStock > 10
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : totalStock > 0
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-rose-50 text-rose-700 border border-rose-200"
                      }`}
                    >
                      {totalStock} Adet
                    </span>
                  </TableCell>

                  {/* Durum */}
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        product.isActive
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${product.isActive ? "bg-emerald-600" : "bg-slate-400"}`} />
                      {product.isActive ? "Aktif" : "Pasif"}
                    </span>
                  </TableCell>

                  {/* İşlemler (Standart Kalem / Sil / Mağazada Gör) */}
                  <TableCell className="py-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      {/* Mağazada Gör */}
                      <Link
                        href={`/urun/${product.slug}`}
                        target="_blank"
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Mağazada Gör"
                      >
                        <ArrowSquareOut className="h-4 w-4" />
                      </Link>

                      {/* Düzenle (Kalem) */}
                      <Link
                        href={`/admin/urunler/${product.id}`}
                        className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors"
                        title="Ürünü Düzenle"
                      >
                        <PencilSimple className="h-4 w-4" />
                      </Link>

                      {/* Sil */}
                      <button
                        type="button"
                        onClick={() => handleDelete(product.id, product.name)}
                        disabled={deletingId === product.id}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer disabled:opacity-50"
                        title="Ürünü Sil"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  </div>
  );
}
