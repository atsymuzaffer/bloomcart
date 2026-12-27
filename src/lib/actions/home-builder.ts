"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user || (session.user.role !== "ADMIN" && session.user.role !== "STAFF")) {
    throw new Error("Yetkisiz işlem.");
  }
}

export async function updateHomeSectionOrder(orderedIds: string[]) {
  await requireAdmin();

  // Her id'yi array'deki index'ine göre order vererek güncelle
  const promises = orderedIds.map((id, index) =>
    prisma.homeSection.update({
      where: { id },
      data: { order: index },
    })
  );

  await Promise.all(promises);
  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

export async function toggleHomeSectionActive(id: string, isActive: boolean) {
  await requireAdmin();

  await prisma.homeSection.update({
    where: { id },
    data: { isActive },
  });

  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

export async function updateHomeSectionSettings(id: string, settings: any) {
  await requireAdmin();

  await prisma.homeSection.update({
    where: { id },
    data: { settings },
  });

  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

export async function createHomeSection(data: { type: string; title?: string }) {
  await requireAdmin();

  // Find max order
  const maxOrder = await prisma.homeSection.findFirst({
    orderBy: { order: "desc" },
  });
  
  const order = maxOrder ? maxOrder.order + 1 : 0;

  await prisma.homeSection.create({
    data: {
      type: data.type,
      title: data.title,
      order,
      isActive: true,
      settings: {},
    },
  });

  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

export async function deleteHomeSection(id: string) {
  await requireAdmin();

  await prisma.homeSection.delete({ where: { id } });

  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

export async function seedDefaultHomeSections() {
  await requireAdmin();

  const defaultSections = [
    { type: "CATEGORY_STORIES", title: "Kategori Hikayeleri (Stories)", order: 0 },
    { type: "CAMPAIGN_BANNERS", title: "Üst Kampanya Bannerları (2'li)", order: 1 },
    { type: "FAVORITES", title: "Favorilerim Vitrini", order: 2 },
    { type: "CATEGORY_PROMOS", title: "Öne Çıkan Kategori Kartları & Bannerları", order: 3 },
    { type: "CAMPAIGN_BANNERS_2", title: "Alt Kampanya Bannerları", order: 4 },
    { type: "PRODUCT_SHELF", title: "Seçili Ürünler Vitrini", order: 5 },
    { type: "TRUST_BAR", title: "Neden Biz? / Güven Rozetleri", order: 6 },
    { type: "REVIEWS", title: "Müşteri Değerlendirmeleri & Sosyal Kanıt", order: 7 },
  ];

  await prisma.homeSection.deleteMany({});

  for (const s of defaultSections) {
    await prisma.homeSection.create({
      data: {
        type: s.type,
        title: s.title,
        order: s.order,
        isActive: true,
        settings: {},
      },
    });
  }

  revalidatePath("/");
  revalidatePath("/admin/gorunum/ana-sayfa");
  return { success: true };
}

