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

export async function createNavigationItem(data: { label: string; href: string; menuLocation: string }) {
  await requireAdmin();

  const maxOrder = await prisma.navigationItem.findFirst({
    where: { menuLocation: data.menuLocation },
    orderBy: { order: "desc" },
  });

  const order = maxOrder ? maxOrder.order + 1 : 0;

  await prisma.navigationItem.create({
    data: {
      label: data.label,
      href: data.href,
      menuLocation: data.menuLocation,
      order,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  return { success: true };
}

export async function updateNavigationOrder(location: string, orderedIds: string[]) {
  await requireAdmin();

  const promises = orderedIds.map((id, index) =>
    prisma.navigationItem.update({
      where: { id },
      data: { order: index },
    })
  );

  await Promise.all(promises);

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  return { success: true };
}

export async function updateNavigationItem(data: { id: string; label: string; href: string }) {
  await requireAdmin();

  await prisma.navigationItem.update({
    where: { id: data.id },
    data: {
      label: data.label.trim(),
      href: data.href.trim(),
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  return { success: true };
}

export async function toggleNavigationItemActive(id: string, isActive: boolean) {
  await requireAdmin();

  await prisma.navigationItem.update({
    where: { id },
    data: { isActive },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  return { success: true };
}

export async function deleteNavigationItem(id: string) {
  await requireAdmin();

  await prisma.navigationItem.delete({ where: { id } });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  return { success: true };
}

