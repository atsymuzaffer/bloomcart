"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";

export async function updateProfile(data: { name: string; phone?: string }) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    await prisma.user.update({
      where: { id: session.user.id },
      data: {
        name: data.name.trim(),
        phone: data.phone?.trim() || null,
      },
    });

    revalidatePath("/hesabim/uyelik-bilgileri");
    revalidatePath("/hesabim");
    return { success: true };
  } catch (error) {
    console.error("Profile update error:", error);
    return { success: false, error: "Bilgiler güncellenirken bir hata oluştu." };
  }
}

export async function changePassword(data: { currentPass: string; newPass: string }) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum açmanız gerekiyor." };
  }

  try {
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user || !user.passwordHash) {
      return { success: false, error: "Kullanıcı bulunamadı veya şifresiz giriş yapılmış." };
    }

    const isValid = await bcrypt.compare(data.currentPass, user.passwordHash);
    if (!isValid) {
      return { success: false, error: "Mevcut şifreniz hatalı." };
    }

    if (data.newPass.length < 6) {
      return { success: false, error: "Yeni şifre en az 6 karakter olmalıdır." };
    }

    const hashedPassword = await bcrypt.hash(data.newPass, 10);
    await prisma.user.update({
      where: { id: session.user.id },
      data: { passwordHash: hashedPassword },
    });

    return { success: true };
  } catch (error) {
    console.error("Password change error:", error);
    return { success: false, error: "Şifre değiştirilirken bir hata oluştu." };
  }
}
