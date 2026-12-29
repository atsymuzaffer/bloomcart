"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { Textarea } from "@/components/ui/textarea";
import { field, useSubmit } from "@/hooks/use-submit";
import { deleteContactMessage, markContactMessageRead, replyToContactMessage } from "@/lib/actions/settings";
import { formatDateTime } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface MessageRow { id: string; fullName: string; email: string; phone: string | null; subject: string; message: string; isRead: boolean; replyNote: string | null; createdAt: Date }

export function MessageItem({ message, canReply, canDelete }: { message: MessageRow; canReply: boolean; canDelete: boolean }) {
  const router = useRouter();
  const [replying, setReplying] = useState(false);
  const [busy, startTransition] = useTransition();
  const { pending, result, submit } = useSubmit();
  return (
    <li className={cn("rounded-xl border border-border bg-white p-5", !message.isRead && "border-primary")}>
      <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="text-lg font-semibold">{message.subject}</h2><span className="text-sm text-muted-foreground">{formatDateTime(message.createdAt)}</span></div>
      <p className="text-muted-foreground">{message.fullName}, <a href={`mailto:${message.email}`} className="text-primary underline underline-offset-4">{message.email}</a>{message.phone && `, ${message.phone}`}</p>
      <p className="mt-3 whitespace-pre-line">{message.message}</p>
      {message.replyNote && <p className="mt-4 whitespace-pre-line rounded-lg bg-emerald-50 p-4"><strong>Yanıtınız:</strong> {message.replyNote}</p>}
      {result && <div className="mt-3"><FormMessage result={result} success="Yanıt kaydedildi." /></div>}
      {replying ? (
        <form className="mt-4 space-y-3" onSubmit={submit((data) => replyToContactMessage(message.id, field(data, "reply")), () => { setReplying(false); router.refresh(); })}>
          <Textarea name="reply" aria-label="Yanıtınız" required autoFocus defaultValue={message.replyNote ?? ""} />
          <div className="flex gap-2"><Button type="submit" disabled={pending}>Yanıtı gönder</Button><Button type="button" variant="ghost" onClick={() => setReplying(false)}>Vazgeç</Button></div>
        </form>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {canReply && <Button size="sm" onClick={() => setReplying(true)}>{message.replyNote ? "Yeniden yanıtla" : "Yanıtla"}</Button>}
          {canReply && <Button size="sm" variant="outline" disabled={busy} onClick={() => startTransition(async () => { await markContactMessageRead(message.id, !message.isRead); router.refresh(); })}>{message.isRead ? "Okunmadı yap" : "Okundu yap"}</Button>}
          {canDelete && <Button size="sm" variant="ghost" disabled={busy} onClick={() => window.confirm("Mesaj kalıcı olarak silinsin mi?") && startTransition(async () => { await deleteContactMessage(message.id); router.refresh(); })}>Sil</Button>}
        </div>
      )}
    </li>
  );
}
