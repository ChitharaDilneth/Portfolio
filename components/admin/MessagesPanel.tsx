"use client";

import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Mail,
  MailOpen,
  Search,
  Trash2,
} from "lucide-react";
import { useMemo, useState } from "react";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import type { MessageDTO } from "@/types/portfolio";

interface MessagesPanelProps {
  initialMessages: MessageDTO[];
  onStatsRefresh: () => Promise<void>;
}

type ReadFilter = "all" | "unread" | "read";
const PAGE_SIZE = 8;

export function MessagesPanel({
  initialMessages,
  onStatsRefresh,
}: MessagesPanelProps) {
  const [prevInitial, setPrevInitial] = useState<MessageDTO[]>(initialMessages);
  const [messages, setMessages] = useState<MessageDTO[]>(initialMessages);
  if (prevInitial !== initialMessages) {
    setPrevInitial(initialMessages);
    setMessages(initialMessages);
  }
  const [selected, setSelected] = useState<MessageDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MessageDTO | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<ReadFilter>("all");
  const [page, setPage] = useState(1);

  const filteredMessages = useMemo(() => {
    const q = query.trim().toLowerCase();
    return messages.filter((msg) => {
      if (statusFilter === "unread" && msg.isRead) return false;
      if (statusFilter === "read" && !msg.isRead) return false;
      if (!q) return true;
      return (
        msg.fullName.toLowerCase().includes(q) ||
        msg.email.toLowerCase().includes(q) ||
        msg.subject.toLowerCase().includes(q) ||
        msg.message.toLowerCase().includes(q)
      );
    });
  }, [messages, query, statusFilter]);

  const totalPages = Math.max(1, Math.ceil(filteredMessages.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedMessages = filteredMessages.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );
  const unreadCount = useMemo(
    () => messages.filter((m) => !m.isRead).length,
    [messages]
  );

  async function toggleRead(msg: MessageDTO) {
    setTogglingId(msg._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/messages/${msg._id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isRead: !msg.isRead }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to update message status.",
        });
        return;
      }
      setMessages((prev) =>
        prev.map((m) => (m._id === msg._id ? { ...m, isRead: !msg.isRead } : m))
      );
      if (selected?._id === msg._id) {
        setSelected({ ...msg, isRead: !msg.isRead });
      }
      await onStatsRefresh();
      setFeedback({
        type: "success",
        text: msg.isRead ? "Marked message as unread." : "Marked message as read.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while updating message status.",
      });
    } finally {
      setTogglingId(null);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/messages/${deleteTarget._id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to delete message.",
        });
        return;
      }
      setMessages((prev) => prev.filter((m) => m._id !== deleteTarget._id));
      if (selected?._id === deleteTarget._id) setSelected(null);
      setDeleteTarget(null);
      await onStatsRefresh();
      setFeedback({
        type: "success",
        text: "Message deleted.",
      });
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while deleting message.",
      });
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {feedback && (
        <div
          className={`flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-700"
          }`}
        >
          {feedback.type === "success" ? (
            <CheckCircle2 className="h-4 w-4 shrink-0" />
          ) : (
            <AlertCircle className="h-4 w-4 shrink-0" />
          )}
          <span>{feedback.text}</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-3.5">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search by sender, email, subject, or message..."
            className="h-9 w-full rounded-xl border border-zinc-200 bg-zinc-50 pl-9 pr-3 text-sm text-[#111111] outline-none focus:border-[#8B5CF6] focus:bg-white"
          />
        </div>
        <div className="flex items-center gap-1.5 rounded-xl bg-zinc-100 p-1 text-xs font-semibold">
          {(
            [
              { id: "all", label: `All (${messages.length})` },
              { id: "unread", label: `Unread (${unreadCount})` },
              { id: "read", label: `Read (${messages.length - unreadCount})` },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => {
                setStatusFilter(f.id);
                setPage(1);
              }}
              className={`rounded-lg px-3 py-1.5 transition-colors ${
                statusFilter === f.id
                  ? "bg-white text-[#111111] shadow-xs"
                  : "text-zinc-600 hover:text-[#111111]"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {filteredMessages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
          {messages.length === 0
            ? "No contact messages received yet."
            : "No messages match the current search or status filter."}
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Sender</th>
                  <th className="px-5 py-3.5">Subject</th>
                  <th className="px-5 py-3.5">Received</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {pagedMessages.map((msg) => (
                  <tr
                    key={msg._id}
                    className={`transition-colors hover:bg-zinc-50 ${
                      msg.isRead ? "text-zinc-600" : "font-semibold text-[#111111]"
                    }`}
                  >
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                          msg.isRead
                            ? "bg-zinc-100 text-zinc-600"
                            : "bg-[#8B5CF6]/15 text-[#8B5CF6]"
                        }`}
                      >
                        {msg.isRead ? "Read" : "Unread"}
                      </span>
                    </td>
                    <td className="px-5 py-4">
                      <div>{msg.fullName}</div>
                      <div className="text-xs font-normal text-zinc-500">
                        {msg.email}
                      </div>
                    </td>
                    <td className="max-w-xs truncate px-5 py-4">
                      <button
                        type="button"
                        onClick={() => setSelected(msg)}
                        className="text-left hover:text-[#8B5CF6] hover:underline"
                      >
                        {msg.subject}
                      </button>
                    </td>
                    <td className="px-5 py-4 font-mono text-xs text-zinc-500">
                      {new Date(msg.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleRead(msg)}
                          disabled={togglingId === msg._id}
                          title={msg.isRead ? "Mark unread" : "Mark read"}
                          className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:border-[#8B5CF6] hover:text-[#8B5CF6] disabled:opacity-50"
                        >
                          {msg.isRead ? (
                            <Mail className="h-4 w-4" />
                          ) : (
                            <MailOpen className="h-4 w-4" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(msg)}
                          title="Delete message"
                          className="rounded-lg border border-zinc-200 p-2 text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-zinc-200 bg-zinc-50/70 px-5 py-3 text-xs text-zinc-600">
              <span>
                Showing {(safePage - 1) * PAGE_SIZE + 1}–
                {Math.min(safePage * PAGE_SIZE, filteredMessages.length)} of{" "}
                {filteredMessages.length}
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  disabled={safePage <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-semibold text-zinc-700 hover:border-[#8B5CF6] disabled:opacity-40"
                >
                  <ChevronLeft className="h-3.5 w-3.5" />
                  Prev
                </button>
                <span className="px-2 font-mono font-semibold">
                  {safePage} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={safePage >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 bg-white px-2.5 font-semibold text-zinc-700 hover:border-[#8B5CF6] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      <AdminModal
        open={Boolean(selected)}
        title={selected?.subject || "Message"}
        subtitle={
          selected ? `From ${selected.fullName} (${selected.email})` : undefined
        }
        onClose={() => setSelected(null)}
      >
        {selected && (
          <div className="space-y-4">
            <p className="whitespace-pre-line rounded-2xl bg-zinc-50 p-4 text-sm leading-relaxed text-zinc-700">
              {selected.message}
            </p>
            <div className="flex items-center justify-between pt-2">
              <a
                href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(
                  selected.subject
                )}`}
                className="inline-flex min-h-10 items-center rounded-full bg-[#111111] px-5 text-xs font-semibold text-white hover:bg-[#8B5CF6]"
              >
                Reply via Email
              </a>
              <button
                type="button"
                onClick={() => toggleRead(selected)}
                className="text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                Mark as {selected.isRead ? "Unread" : "Read"}
              </button>
            </div>
          </div>
        )}
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Contact Message?"
        description={`Are you sure you want to delete the message from "${deleteTarget?.fullName}"? This action cannot be undone.`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
