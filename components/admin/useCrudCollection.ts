"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

export function useCrudCollection<T extends { _id: string }>(
  endpoint: string,
  initialItems: T[],
  onStatsRefresh?: () => Promise<void>
) {
  const router = useRouter();
  const [prevInitial, setPrevInitial] = useState<T[]>(initialItems);
  const [items, setItems] = useState<T[]>(initialItems);

  if (prevInitial !== initialItems) {
    setPrevInitial(initialItems);
    setItems(initialItems);
  }
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  async function saveItem(payload: Record<string, unknown>, editingId?: string) {
    setSaving(true);
    setFeedback(null);
    try {
      const url = editingId ? `${endpoint}/${editingId}` : endpoint;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to save record.",
        });
        return false;
      }

      const saved = json.data as T;
      setItems((prev) =>
        editingId
          ? prev.map((item) => (item._id === editingId ? saved : item))
          : [...prev, saved]
      );
      setFeedback({
        type: "success",
        text: editingId ? "Record updated successfully." : "Record created successfully.",
      });
      if (onStatsRefresh) await onStatsRefresh();
      router.refresh();
      return true;
    } catch {
      setFeedback({ type: "error", text: "Network error while saving." });
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function deleteItem(id: string) {
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`${endpoint}/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to delete record.",
        });
        return false;
      }

      setItems((prev) => prev.filter((item) => item._id !== id));
      setFeedback({ type: "success", text: "Record deleted." });
      if (onStatsRefresh) await onStatsRefresh();
      router.refresh();
      return true;
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting." });
      return false;
    } finally {
      setDeleting(false);
    }
  }

  return {
    items,
    setItems,
    saving,
    deleting,
    feedback,
    setFeedback,
    saveItem,
    deleteItem,
  };
}
