"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Envelope, Trash, CheckCircle, Phone, User, MagnifyingGlass, EnvelopeOpen } from "@phosphor-icons/react/ssr";
import { markContactMessageRead, deleteContactMessage } from "@/lib/actions/settings";
import { formatDate } from "@/lib/format";

interface MessageItem {
  id: string;
  fullName: string;
  email: string;
  phone: string | null;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: Date;
}

export function MessageManager({ initialMessages }: { initialMessages: MessageItem[] }) {
  const router = useRouter();
  const [messages, setMessages] = useState<MessageItem[]>(initialMessages);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "UNREAD" | "READ">("ALL");

  const unreadCount = messages.filter((m) => !m.isRead).length;

  const filteredMessages = messages.filter((m) => {
    // Status filter
    if (statusFilter === "UNREAD" && m.isRead) return false;
    if (statusFilter === "READ" && !m.isRead) return false;

    // Text search
    if (!search.trim()) return true;
    const q = search.toLowerCase().trim();
    return (
      m.fullName.toLowerCase().includes(q) ||
      m.email.toLowerCase().includes(q) ||
      (m.phone || "").toLowerCase().includes(q) ||
      m.subject.toLowerCase().includes(q) ||
      m.message.toLowerCase().includes(q)
    );
  });

  const handleToggleRead = async (id: string, current: boolean) => {
    setMessages((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isRead: !current } : m))
    );
    await markContactMessageRead(id, !current);
    router.refresh();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Bu mesajı silmek istediğinize emin misiniz?")) return;
    setMessages((prev) => prev.filter((m) => m.id !== id));
    await deleteContactMessage(id);
    router.refresh();
  };

  return (
    <div className="space-y-5">
      {/* Arama Barı & Filtreler */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white p-5 rounded-3xl border border-slate-200/80 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <MagnifyingGlass className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="İsim, e-posta, telefon, konu veya mesaj içeriğinde ara..."
            className="pl-10 rounded-2xl text-xs h-10 border-slate-200 bg-slate-50/50"
          />
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setStatusFilter("ALL")}
            className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              statusFilter === "ALL"
                ? "bg-slate-900 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Tümü ({messages.length})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("UNREAD")}
            className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              statusFilter === "UNREAD"
                ? "bg-emerald-700 text-white shadow-2xs"
                : "bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
            }`}
          >
            Okunmamış ({unreadCount})
          </button>
          <button
            type="button"
            onClick={() => setStatusFilter("READ")}
            className={`rounded-2xl px-3.5 py-2 text-xs font-bold transition-all cursor-pointer ${
              statusFilter === "READ"
                ? "bg-slate-900 text-white shadow-2xs"
                : "bg-slate-100 text-slate-600 hover:bg-slate-200"
            }`}
          >
            Okunmuş ({messages.length - unreadCount})
          </button>
        </div>
      </div>

      {filteredMessages.length === 0 ? (
        <div className="bg-white rounded-3xl border border-dashed border-slate-200 p-12 text-center text-muted-foreground">
          <Envelope className="h-10 w-10 mx-auto text-slate-300 mb-2" />
          <p className="font-bold text-sm">Aramanıza uygun mesaj bulunamadı.</p>
        </div>
      ) : (
        <div className="grid gap-3">
          {filteredMessages.map((m) => (
            <div
              key={m.id}
              className={`bg-white rounded-3xl border p-5 transition-all ${
                m.isRead ? "border-slate-200/80 shadow-2xs" : "border-emerald-300 bg-emerald-50/20 shadow-xs"
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
                <div className="flex items-center gap-3">
                  <span className={`h-2.5 w-2.5 rounded-full ${m.isRead ? "bg-slate-300" : "bg-emerald-600"}`} />
                  <h4 className="text-sm font-bold text-slate-900">{m.subject}</h4>
                  {!m.isRead && (
                    <span className="text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full">
                      Yeni
                    </span>
                  )}
                </div>
                <span className="text-xs text-muted-foreground">{formatDate(m.createdAt)}</span>
              </div>

              <div className="py-3.5 text-xs sm:text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-sans">
                {m.message}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100 text-xs">
                <div className="flex flex-wrap items-center gap-4 text-slate-600">
                  <span className="flex items-center gap-1.5 font-bold text-slate-800">
                    <User className="h-3.5 w-3.5 text-slate-400" />
                    {m.fullName}
                  </span>
                  <a href={`mailto:${m.email}`} className="text-emerald-700 hover:underline font-medium">
                    {m.email}
                  </a>
                  {m.phone && (
                    <span className="flex items-center gap-1 text-slate-500">
                      <Phone className="h-3.5 w-3.5 text-slate-400" />
                      {m.phone}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 justify-end">
                  <Button
                    type="button"
                    onClick={() => handleToggleRead(m.id, m.isRead)}
                    variant="outline"
                    size="sm"
                    className="rounded-xl text-xs cursor-pointer"
                  >
                    {m.isRead ? "Okunmadı İşaretle" : "Okundu Olarak İşaretle"}
                  </Button>

                  <Button
                    type="button"
                    onClick={() => handleDelete(m.id)}
                    variant="ghost"
                    size="sm"
                    className="rounded-xl text-rose-600 hover:bg-rose-50 p-2 cursor-pointer"
                  >
                    <Trash className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
