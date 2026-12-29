import type { Metadata } from "next";
import { AccountShell } from "@/components/account/account-shell";
import { SupportForm } from "@/components/account/support-form";
import { requireCustomer } from "@/lib/customer";
import { formatDateTime } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = { title: "Mesajlarım", robots: { index: false } };

export default async function MessagesPage() {
  const { id: userId } = await requireCustomer("/hesabim/mesajlar");
  const [messages, orders] = await Promise.all([
    // Doğrulanmamış e-posta üzerinden başkasının mesajı görünmesin diye hesap kimliğiyle aranır
    prisma.contactMessage.findMany({ where: { userId }, orderBy: { createdAt: "desc" } }),
    prisma.order.findMany({ where: { userId }, orderBy: { createdAt: "desc" }, take: 20, select: { orderNumber: true } }),
  ]);
  return (
    <AccountShell title="Mesajlarım">
      <SupportForm orderNumbers={orders.map((order) => order.orderNumber)} />
      {messages.length > 0 && (
        <ul className="mt-10 divide-y divide-border border-y border-border">
          {messages.map((message) => (
            <li key={message.id} className="space-y-2 py-5">
              <p className="flex flex-wrap justify-between gap-2"><span className="text-lg font-semibold">{message.subject}</span><span className="text-sm text-muted-foreground">{formatDateTime(message.createdAt)}</span></p>
              <p className="whitespace-pre-line">{message.message}</p>
              {message.replyNote ? <p className="whitespace-pre-line rounded-xl bg-emerald-50 p-4"><strong>Yanıtımız:</strong> {message.replyNote}</p> : <p className="text-sm text-muted-foreground">Yanıt bekliyor</p>}
            </li>
          ))}
        </ul>
      )}
    </AccountShell>
  );
}
