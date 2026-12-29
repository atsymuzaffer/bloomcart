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
    const result = await upsertBlogPost({
      id: form.id,
      title: form.title,
      slug: form.slug,
      content: form.content,
      coverImage: form.coverImage || undefined,
      isPublished: form.isPublished,
    });
    setIsSubmitting(false);
    // Hata varsa form açık kalır, yazı kaybolmaz
    if (!result.success) {
      alert("error" in result && result.error ? result.error : "Yazı kaydedilemedi.");
      return;
    }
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
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-xl border border-border">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Blog başlığı veya slug ile ara..."
            className="pl-10 rounded-xl text-sm h-10 border-border bg-secondary"
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-muted-foreground bg-secondary px-3.5 py-2 rounded-xl">
            {filteredPosts.length} / {posts.length} Yazı
          </span>
          <Button
            onClick={() => openEdit()}
            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-sm gap-2 h-10 px-5 "
          >
            <Plus className="h-4 w-4" weight="bold" />
            <span>Yeni Blog Yazısı</span>
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto rounded-xl bg-white border border-border">
        <Table>
          <TableHeader>
            <TableRow className="bg-secondary border-b border-border">
              <TableHead className="font-bold text-sm text-foreground py-3.5 pl-4">Yazı Başlığı</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">URL Slug</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5">Durum</TableHead>
              <TableHead className="font-bold text-sm text-foreground py-3.5 pr-4 text-right">İşlemler</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredPosts.length === 0 ? (
              <TableRow>
                <TableCell colSpan={4} className="text-center py-12 text-muted-foreground text-sm">
                  Aramanıza uygun blog yazısı bulunamadı.
                </TableCell>
              </TableRow>
            ) : (
              filteredPosts.map((post) => (
                <TableRow key={post.id} className="hover:bg-secondary transition-colors border-b border-border">
                  <TableCell className="py-3 pl-4">
                    <div className="flex items-center gap-3">
                      <div className="relative h-12 w-16 rounded-xl overflow-hidden bg-secondary border border-border shrink-0">
                        {post.coverImage ? (
                          <Image src={post.coverImage} alt={post.title} fill unoptimized className="object-cover" />
                        ) : (
                          <div className="h-full w-full flex items-center justify-center text-muted-foreground bg-secondary">
                            <Newspaper className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => openEdit(post)}
                          className="font-bold text-sm text-foreground hover:text-emerald-700 transition-colors block text-left cursor-pointer truncate max-w-[320px]"
                        >
                          {post.title}
                        </button>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm font-mono text-muted-foreground">
                    <span className="bg-secondary px-2 py-0.5 rounded-md text-sm">
                      /blog/{post.slug}
                    </span>
                  </TableCell>
                  <TableCell>
                    <span
                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-sm font-bold ${
                        post.isPublished
                          ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          : "bg-secondary text-muted-foreground border border-border"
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
                        className="p-2 rounded-xl text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors"
                        title="Blog Yazısını Oku"
                      >
                        <ArrowSquareOut className="h-4 w-4" />
                      </Link>

                      <button
                        type="button"
                        onClick={() => openEdit(post)}
                        className="p-2 rounded-xl text-foreground hover:text-emerald-700 hover:bg-emerald-50 transition-colors cursor-pointer"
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
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-y-auto rounded-xl p-6 bg-white border border-border ">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-foreground">
              {form.id ? "Blog Yazısını Düzenle" : "Yeni Blog Yazısı"}
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 mt-2">
            <div className="bg-secondary border border-border rounded-xl p-4 space-y-3.5">
              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label htmlFor="post-title" className="text-sm font-bold text-foreground">Başlık *</Label>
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
                    className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="post-slug" className="text-sm font-bold text-foreground">URL Slug *</Label>
                  <input
                    id="post-slug"
                    required
                    value={form.slug}
                    onChange={(e) => {
                      setSlugTouched(true);
                      setForm((f) => ({ ...f, slug: e.target.value }));
                    }}
                    className="w-full rounded-xl border border-border bg-white p-2.5 text-sm text-foreground font-mono focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden"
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
                <Label htmlFor="post-content" className="text-sm font-bold text-foreground">Yazı İçeriği *</Label>
                <textarea
                  id="post-content"
                  required
                  rows={8}
                  value={form.content}
                  onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
                  placeholder="Blog içeriğini buraya yazın..."
                  className="w-full rounded-xl border border-border bg-white p-3 text-sm text-foreground focus:border-emerald-600 focus:ring-2 focus:ring-emerald-500/20 focus:outline-hidden leading-relaxed"
                />
              </div>

              <label className="flex items-center gap-3 cursor-pointer p-2.5 rounded-xl bg-white border border-border">
                <input
                  type="checkbox"
                  checked={form.isPublished}
                  onChange={(e) => setForm((f) => ({ ...f, isPublished: e.target.checked }))}
                  className="h-4 w-4 rounded-md border-border text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm font-bold text-foreground">
                  Bu Yazıyı Yayında Tut (Müşteriler Görebilsin)
                </span>
              </label>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-border">
              <Button
                type="button"
                variant="outline"
                onClick={() => setOpen(false)}
                className="rounded-xl text-sm px-4"
              >
                Vazgeç
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-sm px-6 py-2.5"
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
