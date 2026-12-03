"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Award,
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GripVertical,
  LayoutGrid,
  List,
  Loader2,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { useCrudCollection } from "@/components/admin/useCrudCollection";
import type { CertificateDTO } from "@/types/portfolio";

type SortMode = "custom" | "name" | "issuer" | "date";
type ViewMode = "cards" | "list";

const inputCls =
  "h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#8B5CF6]";
const labelCls =
  "mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700";

interface CertificateDraft {
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId: string;
  verificationUrl: string;
  fileUrl: string;
  filePublicId: string;
  fileType: "image" | "pdf";
  description: string;
  isVisible: boolean;
  order: number;
}

function emptyDraft(order: number): CertificateDraft {
  return {
    name: "",
    issuingOrganization: "",
    issueDate: "",
    credentialId: "",
    verificationUrl: "",
    fileUrl: "/images/certificate-placeholder.svg",
    filePublicId: "",
    fileType: "image",
    description: "",
    isVisible: true,
    order,
  };
}

function itemToDraft(item: CertificateDTO): CertificateDraft {
  return {
    name: item.name,
    issuingOrganization: item.issuingOrganization,
    issueDate: item.issueDate,
    credentialId: item.credentialId || "",
    verificationUrl: item.verificationUrl || "",
    fileUrl: item.fileUrl,
    filePublicId: item.filePublicId || "",
    fileType: item.fileType || "image",
    description: item.description || "",
    isVisible: item.isVisible !== false,
    order: item.order ?? 0,
  };
}

function DefaultCertificateBanner({
  fileType,
  isPdf,
}: {
  fileType: "image" | "pdf";
  isPdf: boolean;
}) {
  return (
    <div
      className={`relative flex h-full w-full items-center justify-center overflow-hidden ${
        isPdf
          ? "bg-gradient-to-br from-[#18102D] via-[#2E1065] to-[#0E0A18]"
          : "bg-gradient-to-br from-[#DDD6FE] via-[#C4B5FD] to-[#8B5CF6]"
      }`}
    >
      <div
        className="absolute inset-0 opacity-45"
        style={{
          backgroundImage:
            "radial-gradient(circle at 20% 25%, rgba(255,255,255,0.45), transparent 55%), radial-gradient(circle at 80% 75%, rgba(124,58,237,0.38), transparent 55%)",
        }}
      />
      <div className="relative flex flex-col items-center gap-1 rounded-xl border border-white/25 bg-black/25 px-4 py-2 text-white backdrop-blur-sm">
        {isPdf ? (
          <FileText className="h-5 w-5 text-violet-200" />
        ) : (
          <Award className="h-5 w-5 text-white" />
        )}
        <span className="font-mono text-[10px] font-bold uppercase tracking-widest">
          {fileType === "pdf" ? "PDF Credential" : "Verified Certificate"}
        </span>
      </div>
    </div>
  );
}

export function CertificatesManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: CertificateDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  const router = useRouter();
  const {
    items,
    setItems,
    saving,
    deleting,
    feedback,
    setFeedback,
    saveItem,
    deleteItem,
  } = useCrudCollection<CertificateDTO>(
    "/api/certificates",
    initialItems,
    onStatsRefresh
  );

  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [sortBy, setSortBy] = useState<SortMode>("custom");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState<CertificateDraft>(() =>
    emptyDraft(initialItems.length)
  );
  const [deleteTarget, setDeleteTarget] = useState<CertificateDTO | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const isFilteredOrSorted = Boolean(query.trim()) || sortBy !== "custom";

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? items.filter(
          (item) =>
            item.name.toLowerCase().includes(q) ||
            item.issuingOrganization.toLowerCase().includes(q) ||
            item.issueDate.toLowerCase().includes(q) ||
            (item.credentialId || "").toLowerCase().includes(q) ||
            item.fileType.toLowerCase().includes(q)
        )
      : [...items];

    if (sortBy === "name") {
      filtered.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortBy === "issuer") {
      filtered.sort((a, b) =>
        a.issuingOrganization.localeCompare(b.issuingOrganization)
      );
    } else if (sortBy === "date") {
      filtered.sort((a, b) => b.issueDate.localeCompare(a.issueDate));
    }

    return filtered;
  }, [items, query, sortBy]);

  function openCreate() {
    setEditingId(undefined);
    setDraft(emptyDraft(items.length));
    setModalOpen(true);
  }

  function openEdit(item: CertificateDTO) {
    setEditingId(item._id);
    setDraft(itemToDraft(item));
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const editingIndex = editingId
      ? items.findIndex((i) => i._id === editingId)
      : -1;
    const resolvedOrder = editingId
      ? editingIndex >= 0
        ? editingIndex
        : Number(draft.order || 0)
      : items.length;
    const payload: Record<string, unknown> = {
      name: draft.name,
      issuingOrganization: draft.issuingOrganization,
      issueDate: draft.issueDate,
      credentialId: draft.credentialId,
      verificationUrl: draft.verificationUrl,
      fileUrl: draft.fileUrl,
      filePublicId: draft.filePublicId,
      fileType: draft.fileType,
      description: draft.description,
      isVisible: draft.isVisible,
      order: resolvedOrder,
    };
    const ok = await saveItem(payload, editingId);
    if (ok) {
      setModalOpen(false);
    }
  }

  async function persistOrder(nextItems: CertificateDTO[]) {
    const normalized = nextItems.map((it, idx) => ({ ...it, order: idx }));
    setItems(normalized);
    try {
      const res = await fetch("/api/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "certificates",
          orderedIds: normalized.map((i) => i._id),
        }),
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Failed to save new order." });
      } else {
        setFeedback({ type: "success", text: "Certificates display order updated." });
        router.refresh();
      }
    } catch {
      setFeedback({ type: "error", text: "Network error while saving order." });
    }
  }

  async function moveRow(index: number, delta: -1 | 1) {
    const target = index + delta;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(index, 1);
    next.splice(target, 0, moved);
    await persistOrder(next);
  }

  async function handleDrop(dropIndex: number) {
    if (dragIndex === null || dragIndex === dropIndex || isFilteredOrSorted) {
      setDragIndex(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    setDragIndex(null);
    await persistOrder(next);
  }

  async function toggleVisibility(item: CertificateDTO) {
    const nextVisible = !(item.isVisible !== false);
    setTogglingId(item._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/certificates/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: item.name,
          issuingOrganization: item.issuingOrganization,
          issueDate: item.issueDate,
          credentialId: item.credentialId || "",
          verificationUrl: item.verificationUrl || "",
          fileUrl: item.fileUrl,
          filePublicId: item.filePublicId || "",
          fileType: item.fileType || "image",
          description: item.description || "",
          isVisible: nextVisible,
          order: item.order ?? 0,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to update visibility.",
        });
        return;
      }
      const updated = json.data as CertificateDTO;
      setItems((prev) => prev.map((it) => (it._id === item._id ? updated : it)));
      router.refresh();
      setFeedback({
        type: "success",
        text: nextVisible
          ? `"${item.name}" is now visible on your portfolio.`
          : `"${item.name}" is now hidden from your portfolio.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while updating visibility." });
    } finally {
      setTogglingId(null);
    }
  }

  return (
    <div className="space-y-5">
      {/* Studio Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-[#DDD6FE] bg-white text-[#7C3AED] shadow-[0_6px_18px_rgba(124,58,237,0.12)]">
            <Award className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111111] sm:text-xl">
              Certificates
            </h2>
            <p className="text-xs text-zinc-500">
              Upload, preview, toggle visibility, and drag-and-drop reorder verified credentials and PDFs.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(124,58,237,0.28)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add New Certificate
        </button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`flex items-center gap-2.5 rounded-2xl border p-4 text-sm ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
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

      {/* Search, View Switcher & Sort Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#E5E0F6] bg-white/95 p-3 shadow-[0_6px_22px_-16px_rgba(124,58,237,0.18)]">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search certificates..."
            className="h-9 w-full rounded-full border border-zinc-200/80 bg-[#FAF9FD] pl-10 pr-4 text-xs text-[#111111] outline-none transition focus:border-[#8B5CF6] focus:bg-white"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Cards / List Pill Switcher */}
          <div
            role="group"
            aria-label="View layout"
            className="inline-flex items-center rounded-full border border-[#E5E0F6] bg-[#F8F7FC] p-1"
          >
            <button
              type="button"
              onClick={() => setViewMode("cards")}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                viewMode === "cards"
                  ? "bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] text-white shadow-xs"
                  : "text-zinc-600 hover:text-[#111111]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Cards
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex h-7 items-center gap-1.5 rounded-full px-3 text-xs font-semibold transition ${
                viewMode === "list"
                  ? "bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] text-white shadow-xs"
                  : "text-zinc-600 hover:text-[#111111]"
              }`}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>

          {/* Sort Dropdown */}
          <select
            aria-label="Sort certificates"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            className="h-9 rounded-full border border-[#E5E0F6] bg-[#F8F7FC] px-3.5 text-xs font-semibold text-zinc-700 outline-none transition hover:border-[#C4B5FD] focus:border-[#8B5CF6] focus:bg-white"
          >
            <option value="custom">Sort: Custom Order</option>
            <option value="name">Sort: Name A–Z</option>
            <option value="issuer">Sort: Issuer A–Z</option>
            <option value="date">Sort: Issue Date</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C4B5FD] bg-white/80 p-12 text-center text-sm text-zinc-500">
          {items.length === 0
            ? 'No certificates yet. Click "Add New Certificate" to upload your first credential.'
            : "No certificates match your current search."}
        </div>
      ) : viewMode === "cards" ? (
        /* Cards Grid View */
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item, visibleIdx) => {
            const masterIdx = items.findIndex((i) => i._id === item._id);
            const displayIndex = masterIdx >= 0 ? masterIdx : visibleIdx;
            const isVisible = item.isVisible !== false;
            const isPdf = item.fileType === "pdf";
            const hasImage =
              !isPdf &&
              Boolean(item.fileUrl) &&
              item.fileUrl !== "/images/certificate-placeholder.svg";
            const badgeLabel = isPdf ? "PDF Document" : "Verified Image";

            return (
              <article
                key={item._id}
                draggable={!isFilteredOrSorted}
                onDragStart={(e) => {
                  if (!isFilteredOrSorted && masterIdx >= 0) {
                    e.dataTransfer.effectAllowed = "move";
                    e.dataTransfer.setData("text/plain", String(masterIdx));
                    setDragIndex(masterIdx);
                  }
                }}
                onDragOver={(e) => {
                  if (!isFilteredOrSorted) {
                    e.preventDefault();
                    e.dataTransfer.dropEffect = "move";
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (masterIdx >= 0) void handleDrop(masterIdx);
                }}
                onDragEnd={() => setDragIndex(null)}
                className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-white shadow-[0_10px_28px_-18px_rgba(17,17,17,0.16)] transition-all hover:border-[#C4B5FD] hover:shadow-[0_16px_34px_-16px_rgba(124,58,237,0.2)] ${
                  dragIndex === masterIdx
                    ? "border-[#7C3AED] opacity-75 ring-2 ring-[#7C3AED]/40"
                    : "border-[#E5E0F6]"
                }`}
              >
                {/* Card Top Preview Banner */}
                <div className="relative h-36 w-full bg-zinc-900">
                  <div className="h-full w-full overflow-hidden">
                    {hasImage ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.fileUrl}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-lg"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.fileUrl}
                          alt={item.name}
                          draggable={false}
                          className={`relative z-[1] h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 ${
                            isVisible ? "" : "grayscale-[45%] opacity-75"
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-black/25 via-transparent to-black/20" />
                      </>
                    ) : (
                      <div className={isVisible ? "h-full w-full" : "h-full w-full opacity-65"}>
                        <DefaultCertificateBanner
                          fileType={item.fileType}
                          isPdf={isPdf}
                        />
                      </div>
                    )}
                  </div>

                  {/* Top-left Index Pill */}
                  <span className="absolute left-3 top-3 rounded-full bg-[#18181B]/75 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white shadow-xs backdrop-blur-md">
                    #{displayIndex + 1}
                  </span>

                  {/* Top-right File Type / Credential Pill */}
                  <span className="absolute right-3 top-3 max-w-[65%] truncate rounded-full bg-[#EDE9FE]/92 px-3 py-0.5 text-[11px] font-semibold text-[#4C1D95] shadow-xs backdrop-blur-md">
                    {badgeLabel}
                  </span>

                  {/* Hidden Status Indicator */}
                  {!isVisible && (
                    <span className="absolute bottom-2.5 right-3 rounded-full bg-zinc-900/80 px-2.5 py-0.5 text-[10px] font-semibold text-zinc-200 backdrop-blur-sm">
                      Hidden
                    </span>
                  )}

                  {/* Overlapping Circular Card Icon */}
                  <div className="absolute -bottom-5 left-5 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-[#E9E5F5] bg-white text-[#7C3AED] shadow-[0_6px_16px_rgba(17,17,17,0.12)]">
                    {isPdf ? (
                      <FileText className="h-5 w-5" />
                    ) : (
                      <Award className="h-5 w-5" />
                    )}
                  </div>
                </div>

                {/* Card Content */}
                <div
                  className={`flex flex-1 flex-col px-5 pt-8 pb-4 ${
                    isVisible ? "" : "opacity-65"
                  }`}
                >
                  <h3 className="text-[15px] font-bold leading-snug text-[#111111]">
                    {item.name}
                  </h3>

                  <div className="mt-3 space-y-2 text-xs text-zinc-600">
                    <div className="flex items-start gap-2">
                      <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span className="leading-relaxed">
                        {item.issuingOrganization}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span>{item.issueDate || "—"}</span>
                    </div>
                  </div>
                </div>

                {/* Card Bottom Action Footer */}
                <div className="mt-auto flex items-center justify-between border-t border-zinc-100 px-5 py-3">
                  <div className="flex items-center gap-1">
                    <span
                      title={
                        isFilteredOrSorted
                          ? "Switch to Custom Order & clear search to drag-reorder"
                          : "Drag card to reorder"
                      }
                      className={`inline-flex items-center ${
                        isFilteredOrSorted
                          ? "cursor-not-allowed text-zinc-300"
                          : "cursor-grab text-zinc-400 hover:text-[#7C3AED] active:cursor-grabbing"
                      }`}
                    >
                      <GripVertical className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <button
                      type="button"
                      disabled={masterIdx <= 0 || isFilteredOrSorted}
                      onClick={() => void moveRow(masterIdx, -1)}
                      aria-label={`Move ${item.name} left`}
                      title="Move earlier"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition hover:border-[#8B5CF6] hover:text-[#7C3AED] disabled:opacity-30"
                    >
                      <ArrowLeft className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={
                        masterIdx < 0 ||
                        masterIdx >= items.length - 1 ||
                        isFilteredOrSorted
                      }
                      onClick={() => void moveRow(masterIdx, 1)}
                      aria-label={`Move ${item.name} right`}
                      title="Move later"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition hover:border-[#8B5CF6] hover:text-[#7C3AED] disabled:opacity-30"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    {(item.verificationUrl || item.fileUrl) && (
                      <a
                        href={item.verificationUrl || item.fileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`Open ${item.name}`}
                        title={
                          item.verificationUrl
                            ? "Open Verification Link"
                            : "Open Certificate File"
                        }
                        className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      disabled={togglingId === item._id}
                      onClick={() => toggleVisibility(item)}
                      aria-label={
                        isVisible
                          ? `Hide ${item.name} on portfolio`
                          : `Show ${item.name} on portfolio`
                      }
                      title={
                        isVisible
                          ? "Visible on site (click to hide)"
                          : "Hidden on site (click to show)"
                      }
                      className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition ${
                        isVisible
                          ? "border-zinc-200 bg-white text-zinc-600 hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                          : "border-amber-200 bg-amber-50 text-amber-700 hover:bg-amber-100"
                      } disabled:opacity-50`}
                    >
                      {togglingId === item._id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : isVisible ? (
                        <Eye className="h-3.5 w-3.5" />
                      ) : (
                        <EyeOff className="h-3.5 w-3.5" />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => openEdit(item)}
                      aria-label={`Edit ${item.name}`}
                      title="Edit Certificate"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.name}`}
                      title="Delete Certificate"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 transition hover:bg-red-100 hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        /* Compact List / Table View */
        <div className="overflow-hidden rounded-2xl border border-[#E5E0F6] bg-white shadow-[0_10px_28px_-18px_rgba(17,17,17,0.16)]">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[#E5E0F6] bg-[#FAF9FD] text-xs font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  <th className="w-24 px-4 py-3.5">Order</th>
                  <th className="px-5 py-3.5">Certificate</th>
                  <th className="px-5 py-3.5">Issuer</th>
                  <th className="px-5 py-3.5">Issue Date</th>
                  <th className="px-5 py-3.5">Type</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {visibleItems.map((item, visibleIdx) => {
                  const idx = items.findIndex((i) => i._id === item._id);
                  const isVisible = item.isVisible !== false;
                  const isPdf = item.fileType === "pdf";

                  return (
                    <tr
                      key={item._id}
                      draggable={!isFilteredOrSorted}
                      onDragStart={() => {
                        if (!isFilteredOrSorted && idx >= 0) setDragIndex(idx);
                      }}
                      onDragOver={(e) => {
                        if (!isFilteredOrSorted) e.preventDefault();
                      }}
                      onDrop={() => {
                        if (idx >= 0) void handleDrop(idx);
                      }}
                      className={`hover:bg-[#FAF8FF] ${
                        dragIndex === idx ? "bg-[#8B5CF6]/5" : ""
                      } ${isVisible ? "" : "opacity-65"}`}
                    >
                      <td className="px-4 py-3.5">
                        <div className="inline-flex items-center gap-1">
                          <GripVertical
                            className={`h-4 w-4 ${
                              isFilteredOrSorted
                                ? "text-zinc-300"
                                : "cursor-grab text-zinc-400"
                            }`}
                            aria-hidden="true"
                          />
                          <button
                            type="button"
                            onClick={() => moveRow(idx, -1)}
                            disabled={idx <= 0 || isFilteredOrSorted}
                            aria-label="Move up"
                            className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveRow(idx, 1)}
                            disabled={idx === items.length - 1 || isFilteredOrSorted}
                            aria-label="Move down"
                            className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[#E9E5F5] bg-[#FAF8FF] text-[#7C3AED]">
                            {isPdf ? (
                              <FileText className="h-4 w-4" />
                            ) : (
                              <Award className="h-4 w-4" />
                            )}
                          </span>
                          <p className="font-semibold text-[#111111]">
                            #{idx >= 0 ? idx + 1 : visibleIdx + 1} · {item.name}
                          </p>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-600">
                        {item.issuingOrganization}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-600">
                        {item.issueDate || "—"}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                          {item.fileType.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            disabled={togglingId === item._id}
                            onClick={() => toggleVisibility(item)}
                            aria-label={
                              isVisible
                                ? `Hide ${item.name}`
                                : `Show ${item.name}`
                            }
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-600 hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                          >
                            {isVisible ? (
                              <Eye className="h-3.5 w-3.5" />
                            ) : (
                              <EyeOff className="h-3.5 w-3.5 text-zinc-400" />
                            )}
                          </button>
                          <button
                            type="button"
                            onClick={() => openEdit(item)}
                            aria-label={`Edit ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.name}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-red-100 bg-red-50 text-red-500 hover:bg-red-100 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add / Edit Modal */}
      <AdminModal
        open={modalOpen}
        title={editingId ? "Edit Certificate" : "Add New Certificate"}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E9E5F5] bg-[#FAF8FF] px-4 py-2.5">
              <div>
                <p className="text-xs font-bold text-[#111111]">
                  Visible on Live Portfolio
                </p>
                <p className="text-[11px] text-zinc-500">
                  Toggle off to keep this certificate saved privately without displaying it on the site.
                </p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={draft.isVisible}
                onClick={() =>
                  setDraft((prev) => ({ ...prev, isVisible: !prev.isVisible }))
                }
                className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#E9E5F5] bg-white px-3 py-1.5 shadow-2xs"
              >
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    draft.isVisible ? "bg-[#7C3AED]" : "bg-zinc-300"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow-xs transition-transform ${
                      draft.isVisible ? "translate-x-4" : "translate-x-1"
                    }`}
                  />
                </span>
                <span className="text-xs font-semibold text-[#111111]">
                  {draft.isVisible ? "Visible" : "Hidden"}
                </span>
              </button>
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Certificate Name *</label>
              <input
                required
                value={draft.name}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, name: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Issuing Organisation *</label>
              <input
                required
                value={draft.issuingOrganization}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    issuingOrganization: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Issue Date *</label>
              <input
                required
                placeholder="2026-06"
                value={draft.issueDate}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, issueDate: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Credential ID</label>
              <input
                value={draft.credentialId}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, credentialId: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Verification URL</label>
              <input
                value={draft.verificationUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    verificationUrl: e.target.value,
                  }))
                }
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <FileUploadField
                label="Certificate Image or PDF"
                folder="certificates"
                accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                value={draft.fileUrl}
                onChangeUrl={(url) =>
                  setDraft((prev) => ({ ...prev, fileUrl: url }))
                }
                onUploaded={({ url, publicId, fileType }) =>
                  setDraft((prev) => ({
                    ...prev,
                    fileUrl: url,
                    filePublicId: publicId,
                    fileType,
                  }))
                }
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Description</label>
              <textarea
                rows={2}
                value={draft.description}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, description: e.target.value }))
                }
                className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-3 border-t border-zinc-100 pt-4">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="min-h-10 rounded-full border border-zinc-300 px-5 text-xs font-semibold text-[#111111]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-6 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(124,58,237,0.28)] hover:brightness-110 disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? "Update Record" : "Create Record"}
            </button>
          </div>
        </form>
      </AdminModal>

      {/* Delete Confirm Dialog */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Certificate?"
        description={`Are you sure you want to delete "${
          deleteTarget ? deleteTarget.name : ""
        }"?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={async () => {
          if (!deleteTarget) return;
          const ok = await deleteItem(deleteTarget._id);
          if (ok) setDeleteTarget(null);
        }}
      />
    </div>
  );
}
