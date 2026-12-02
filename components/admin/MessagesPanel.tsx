"use client";

import { Mail, MailOpen, Trash2 } from "lucide-react";
import { useState } from "react";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import type { MessageDTO } from "@/types/portfolio";

interface MessagesPanelProps {
  initialMessages: MessageDTO[];
  onStatsRefresh: () => Promise<void>;
}

export function MessagesPanel({
  initialMessages,
  onStatsRefresh,
}: MessagesPanelProps) {
  const [messages, setMessages] = useState<MessageDTO[]>(initialMessages);
  const [selected, setSelected] = useState<MessageDTO | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<MessageDTO | null>(null);
  const [deleting, setDeleting] = useState(false);

  async function toggleRead(msg: MessageDTO) {
    const res = await fetch(`/api/messages/${msg._id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isRead: !msg.isRead }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setMessages((prev) =>
        prev.map((m) => (m._id === msg._id ? { ...m, isRead: !msg.isRead } : m))
      );
      if (selected?._id === msg._id) {
        setSelected({ ...msg, isRead: !msg.isRead });
      }
      await onStatsRefresh();
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/messages/${deleteTarget._id}`, {
        method: "DELETE",
      });
      if (res.ok) {
        setMessages((prev) => prev.filter((m) => m._id !== deleteTarget._id));
        if (selected?._id === deleteTarget._id) setSelected(null);
        setDeleteTarget(null);
        await onStatsRefresh();
      }
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-4">
      {messages.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
          No contact messages received yet.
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
                {messages.map((msg) => (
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
                          title={msg.isRead ? "Mark unread" : "Mark read"}
                          className="rounded-lg border border-zinc-200 p-2 text-zinc-600 hover:border-[#8B5CF6] hover:text-[#8B5CF6]"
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
