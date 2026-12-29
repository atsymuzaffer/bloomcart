"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { requirePermission } from "@/lib/authz";
import { logAdminAction } from "@/lib/audit";

export async function createNavigationItem(data: { label: string; href: string; menuLocation: string }) {
  const actor = await requirePermission("menus.edit");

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
  await logAdminAction(actor, "CREATE_NAVIGATION_ITEM", "NavigationItem", null);
  return { success: true };
}

export async function updateNavigationOrder(location: string, orderedIds: string[]) {
  const actor = await requirePermission("menus.edit");

  const promises = orderedIds.map((id, index) =>
    prisma.navigationItem.update({
      where: { id },
      data: { order: index },
    })
  );

  await Promise.all(promises);

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  await logAdminAction(actor, "UPDATE_NAVIGATION_ORDER", "NavigationItem", null);
  return { success: true };
}

export async function updateNavigationItem(data: { id: string; label: string; href: string }) {
  const actor = await requirePermission("menus.edit");

  await prisma.navigationItem.update({
    where: { id: data.id },
    data: {
      label: data.label.trim(),
      href: data.href.trim(),
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  await logAdminAction(actor, "UPDATE_NAVIGATION_ITEM", "NavigationItem", data.id);
  return { success: true };
}

export async function toggleNavigationItemActive(id: string, isActive: boolean) {
  const actor = await requirePermission("menus.edit");

  await prisma.navigationItem.update({
    where: { id },
    data: { isActive },
  });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  await logAdminAction(actor, "TOGGLE_NAVIGATION_ITEM_ACTIVE", "NavigationItem", id);
  return { success: true };
}

export async function deleteNavigationItem(id: string) {
  const actor = await requirePermission("menus.edit");

  await prisma.navigationItem.delete({ where: { id } });

  revalidatePath("/", "layout");
  revalidatePath("/admin/gorunum/menuler");
  await logAdminAction(actor, "DELETE_NAVIGATION_ITEM", "NavigationItem", id);
  return { success: true };
}

