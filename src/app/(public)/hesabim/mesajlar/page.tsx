import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { redirect } from "next/navigation";
import { SupportMessagesClient } from "@/components/account/support-messages-client";
import { ChatCircleDots } from "@phosphor-icons/react/ssr";

export const metadata = {
  title: "Mesaj ve Taleplerim | Florist Commerce",
};

export default async function UserMessagesPage() {
  const session = await auth();
  if (!session?.user?.email) {
    redirect("/giris?callbackUrl=/hesabim/mesajlar");
  }

  const messages = await prisma.contactMessage.findMany({
    where: { email: session.user.email },
    orderBy: { createdAt: "desc" },
  });

  const formatted = messages.map((m) => ({
    id: m.id,
    subject: m.subject,
    message: m.message,
    isRead: m.isRead,
    createdAt: m.createdAt.toISOString(),
  }));

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <h1 className="font-heading text-2xl sm:text-3xl font-bold text-slate-900 flex items-center gap-2.5">
          <ChatCircleDots className="h-7 w-7 text-emerald-700" />
          Mesaj ve Taleplerim
        </h1>
        <p className="mt-1 text-xs text-muted-foreground">
          Müşteri temsilcilerimizle yaptığınız yazışmalar ve destek talepleriniz.
        </p>
      </div>

      <SupportMessagesClient messages={formatted} />
    </div>
  );
}
