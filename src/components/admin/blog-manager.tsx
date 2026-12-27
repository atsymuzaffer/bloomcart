"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Plus, PencilSimple, Trash, ArrowSquareOut, Newspaper, MagnifyingGlass } from "@phosphor-icons/react/ssr";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ImageUploadInput } from "@/components/admin/image-upload-input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { upsertBlogPost, deleteBlogPost } from "@/lib/actions/admin/blog";

interface PostData {
  id: string;
  title: string;
  slug: string;
  content: string;
  coverImage: string | null;
  isPublished: boolean;
}

function slugify(text: string) {
  const map: Record<string, string> = {
    ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u",
    Ç: "c", Ğ: "g", İ: "i", Ö: "o", Ş: "s", Ü: "u",
  };
  return text
    .split("")
    .map((c) => map[c] ?? c)
    .join("")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

const emptyForm = {
  id: undefined as string | undefined,
  title: "",
  slug: "",
  content: "",
  coverImage: "",
  isPublished: true,
};

export function BlogManager({ posts }: { posts: PostData[] }) {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [slugTouched, setSlugTouched] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const filteredPosts = posts.filter((p) => {
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
  });

  const openEdit = (post?: PostData) => {
    if (post) {
      setForm({
        id: post.id,
        title: post.title,
        slug: post.slug,
        content: post.content,
        coverImage: post.coverImage ?? "",
        isPublished: post.isPublished,
      });
      setSlugTouched(true);
    } else {
      setForm(emptyForm);
      setSlugTouched(false);
    }
    setOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    await upsertBlogPost({
      id: form.id,
      title: form.title,
      slug: form.slug,
      content: form.content,
      coverImage: form.coverImage || undefined,
      isPublished: form.isPublished,
    });
    setIsSubmitting(false);
    setOpen(false);
    router.refresh();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`"${title}" blog yazısını silmek istediğinize emin misiniz?`)) return;
    await deleteBlogPost(id);
    router.refresh();
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Arama Barı & Buton */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Blog başlığı veya slug ile ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3.5 py-2 rounded-2xl">
            {filteredPosts.length} / {posts.length} Yazı
          </span>
          <Button
            onClick={() => openEdit()}
            className="rounded-2xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs gap-2 h-10 px-5 shadow-sm"
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Blog Yazısı</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-2xl bg-white border border-slate-200 shadow-xs">
        <Table>
          <TableHeader>
            <TableRow className="bg-slate-50/70 border-b border-slate-200">
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pl-4">Yazı Başlığı</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">URL Slug</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-xs text-slate-800 py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPosts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-slate-500 text-xs">
                  Aramanıza uygun blog yazısı bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredPosts.map((post) => (
                <TableRow key={post.id} className="hover:bg-slate-50/80 transition-colors border-b border-slate-100">
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
                        {post.coverImage ? (
                          <Image src={post.coverImage} alt={post.title} fill unoptimized className="object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-slate-400 bg-slate-50">
                            <Newspaper className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className="font-bold text-xs text-slate-900 hover:text-emerald-700 transition-colors block text-left cursor-pointer truncate max-w-[320px]"
                        >
                          {post.title}
                        </button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-mono text-slate-600">
                    <span className="bg-slate-100 px-2 py-0.5 rounded-md text-[11px]">
                      /blog/{post.slug}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold ${
                        post.isPublished
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-slate-100 text-slate-600 border border-slate-200"
                      }`}
                    >
                      <span className={`h-1.5 w-1.5 rounded-full ${post.isPublished ? "bg-emerald-600" : "bg-slate-400"}`} />
                      {post.isPublished ? "Yayında" : "Taslak"}
                    </span>
                  </TableCell>
                  <TableCell className="py-3 pr-4 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/blog/${post.slug}`}
                        target="_blank"
                        className="p-2 rounded-xl text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                        title="Blog Yazısını Oku"
                      >
                        <ArrowSquareOut className="h-4 w-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="p-2 rounded-xl text-slate-700 hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
                        title="Yazıyı Düzenle"
                      >
                        <PencilSimple className="h-4 w-4" />
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDelete(post.id, post.title)}
                        className="p-2 rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        title="Yazıyı Sil"
                      >
                        <Trash className="h-4 w-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Modal Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl p-6 bg-white border border-slate-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-black text-slate-900">
              {form.id ? "Blog Yazısını Düzenle" : "Yeni Blog Yazısı"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="bg-slate-50/80 border border-slate-200 rounded-2xl p-4 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="post-title" className="text-xs font-bold text-slate-800">Başlık *</Label>
                  <input
                    id="post-title"
                    required
                    value={form.title}
                    onChange={(e) => {
                      const title = e.target.value;
                      setForm((f) => ({
                        ...f,
                        title,
                        slug: slugTouched ? f.slug : slugify(title),
                      }));
                    }}
                    placeholder="Örn: Evde Orkide Bakımının Püf Noktaları"
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-slug" className="text-xs font-bold text-slate-800">URL Slug *</Label>
                  <input
                    id="post-slug"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((f) => ({ ...f, slug: e.target.value }));
                    }}
                    className="w-full rounded-xl border border-slate-300 bg-white p-2.5 text-xs text-slate-900 font-mono shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>
              </div>

              <ImageUploadInput
                label="Kapak Görseli"
                value={form.coverImage}
                onChange={(url) => setForm((f) => ({ ...f, coverImage: url }))}
                aspectRatio="wide"
                placeholder="https://... veya dosya yükleyin"
              />

              <div className="space-y-1.5">
                <Label htmlFor="post-content" className="text-xs font-bold text-slate-800">Yazı İçeriği *</Label>
                <textarea
                  id="post-content"
                  required
                  rows={8}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder="Blog içeriğini buraya yazın..."
                  className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs text-slate-900 shadow-2xs focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden leading-relaxed"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-2.5 rounded-xl bg-white border border-slate-200">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                  className="h-4 w-4 rounded-md border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-xs font-bold text-slate-800">
                  Bu Yazıyı Yayında Tut (Müşteriler Görebilsin)
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-xl text-xs px-4"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-6 py-2.5 shadow-xs"
              >
                {isSubmitting ? "Kaydediliyor..." : form.id ? "Değişiklikleri Kaydet" : "Yazıyı Yayınla"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
