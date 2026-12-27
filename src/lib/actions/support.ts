"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";

export async function submitSupportMessage(data: {
  subject: string;
  message: string;
  orderNumber?: string;
}) {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Mesaj göndermek için giriş yapmalısınız." };
  }

  try {
    const formattedSubject = data.orderNumber
      ? `[Sipariş: ${data.orderNumber}] ${data.subject}`
      : data.subject;

    await prisma.contactMessage.create({
      data: {
        fullName: session.user.name || "Kullanıcı",
        email: session.user.email || "",
        subject: formattedSubject,
        message: data.message.trim(),
      },
    });

    revalidatePath("/hesabim/mesajlar");
    return { success: true };
  } catch (error) {
    console.error("Support message error:", error);
    return { success: false, error: "Talebiniz iletilirken bir hata oluştu." };
  }
}
