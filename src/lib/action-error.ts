import "server-only";
import { Prisma } from "@/generated/prisma/client";

/** Veritabanı hatasını panelde gösterilebilecek bir cümleye çevirir. */
export function actionError(error: unknown): string {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === "P2002") return "Aynı bağlantı adına veya koda sahip başka bir kayıt var.";
    if (error.code === "P2025") return "Kayıt bulunamadı. Sayfayı yenileyin.";
    if (error.code === "P2003") return "Bu kayıt başka kayıtlarda kullanıldığı için değiştirilemiyor.";
  }
  if (error instanceof Error && !(error instanceof Prisma.PrismaClientValidationError)) {
    if (error.message === "Bu işlem için yetkiniz yok.") return error.message;
  }
  console.error("Panel işlemi başarısız:", error);
  return "İşlem tamamlanamadı. Lütfen tekrar deneyin.";
}
