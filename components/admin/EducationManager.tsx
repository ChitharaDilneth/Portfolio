"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  GraduationCap,
  GripVertical,
  Landmark,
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
import {
  ABOUT_CARD_ICON_OPTIONS,
  resolveAboutCardIcon,
  type AboutCardIconKey,
} from "@/lib/about-icons";
import {
  getCloudinaryPreviewUrl,
  getCloudinaryThumbnailUrl,
} from "@/lib/cloudinary-url";
import { EDUCATION_STATUSES, type EducationDTO } from "@/types/portfolio";

type SortMode = "custom" | "degree" | "status" | "recent";
type ViewMode = "cards" | "list";

const inputCls =
  "h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#8B5CF6]";
const labelCls =
  "mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700";

const linesToArray = (v: unknown) =>
  String(v || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

interface EducationDraft {
  institution: string;
  degree: string;
  fieldOfStudy: string;
  startDate: string;
  endDate: string;
  status: EducationDTO["status"];
  gpaOrGrade: string;
  location: string;
  badgeText: string;
  iconKey: string;
  coverImageUrl: string;
  coverImagePublicId: string;
  isVisible: boolean;
  achievementsText: string;
  description: string;
  order: number;
}

function emptyDraft(order: number): EducationDraft {
  return {
    institution: "",
    degree: "",
    fieldOfStudy: "",
    startDate: "",
    endDate: "",
    status: "Ongoing",
    gpaOrGrade: "",
    location: "",
    badgeText: "",
    iconKey: "graduation-cap",
    coverImageUrl: "",
    coverImagePublicId: "",
    isVisible: true,
    achievementsText: "",
    description: "",
    order,
  };
}

function itemToDraft(item: EducationDTO): EducationDraft {
  return {
    institution: item.institution,
    degree: item.degree,
    fieldOfStudy: item.fieldOfStudy || "",
    startDate: item.startDate || "",
    endDate: item.endDate || "",
    status: item.status === "Completed" ? "Completed" : "Ongoing",
    gpaOrGrade: item.gpaOrGrade || "",
    location: item.location || "",
    badgeText: item.badgeText || "",
    iconKey: item.iconKey || "graduation-cap",
    coverImageUrl: item.coverImageUrl || "",
    coverImagePublicId: item.coverImagePublicId || "",
    isVisible: item.isVisible !== false,
    achievementsText: (item.achievements || []).join("\n"),
    description: item.description || "",
    order: item.order ?? 0,
  };
}

function formatPeriod(item: EducationDTO): string {
  const start = item.startDate?.trim();
  const end = item.endDate?.trim();
  if (start && end) return `${start} – ${end}`;
  if (start || end) return start || end || "—";
  return "—";
}

/** Curated SVG/gradient cover banner fallback when no custom cover image is set. */
function DefaultEducationBanner({
  iconKey,
  index,
}: {
  iconKey?: string;
  index: number;
}) {
  const key = (iconKey || "").toLowerCase();
  const variant =
    key === "laptop" || key === "code" || key === "terminal"
      ? "code"
      : key === "cpu" ||
          key === "brain-circuit" ||
          key === "book-open" ||
          key === "sparkles"
        ? "ai"
        : index % 3 === 1
          ? "code"
          : index % 3 === 2
            ? "ai"
            : "campus";

  if (variant === "code") {
    return (
      <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#1E1038] via-[#2E1065] to-[#0F0B1A]">
        <div
          className="absolute inset-0 opacity-35"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 25%, rgba(167,139,250,0.45), transparent 55%), radial-gradient(circle at 80% 70%, rgba(124,58,237,0.4), transparent 55%)",
          }}
        />
        <div className="absolute inset-4 flex flex-col justify-center rounded-xl border border-white/12 bg-[#0B0914]/80 p-3 font-mono text-[10px] leading-relaxed text-violet-200/80 shadow-inner backdrop-blur-xs">
          <div className="mb-1.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-400/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-400/80" />
          </div>
          <p className="truncate text-purple-300">
            const model = trainPipeline(dataset);
          </p>
          <p className="truncate text-indigo-200/70">
            export async function infer(features) {"{"}
          </p>
          <p className="truncate pl-3 text-violet-300/60">
            return await architecture.predict(features);
          </p>
        </div>
      </div>
    );
  }

  if (variant === "ai") {
    return (
      <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-gradient-to-br from-[#0B0718] via-[#1C0D3D] to-[#2E1065]">
        <div
          className="absolute inset-0 opacity-60"
          style={{
            backgroundImage:
              "radial-gradient(circle at 50% 50%, rgba(168,85,247,0.55) 0%, rgba(109,40,217,0.22) 40%, transparent 72%)",
          }}
        />
        <div
          className="absolute inset-0 opacity-20"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(196,181,253,0.35) 1px, transparent 1px), linear-gradient(to bottom, rgba(196,181,253,0.35) 1px, transparent 1px)",
            backgroundSize: "18px 18px",
          }}
        />
        <div className="relative flex h-16 w-20 items-center justify-center rounded-2xl border border-purple-300/50 bg-[#1B0E35]/90 shadow-[0_0_28px_rgba(168,85,247,0.65)]">
          <span className="text-xl font-extrabold tracking-widest text-purple-100 drop-shadow-[0_0_10px_rgba(216,180,254,0.9)]">
            AI
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-br from-[#C4B5FD] via-[#DDD6FE] to-[#A78BFA]">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          backgroundImage:
            "radial-gradient(circle at 18% 20%, rgba(255,255,255,0.85), transparent 50%), radial-gradient(circle at 82% 28%, rgba(109,40,217,0.25), transparent 55%)",
        }}
      />
      <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-[#3B0764]/45 via-[#4C1D95]/15 to-transparent" />
      <div className="absolute inset-0 flex items-center justify-center">
        <div className="rounded-xl border border-white/50 bg-white/35 px-4 py-2 text-center shadow-sm backdrop-blur-md">
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#4C1D95]">
            Academic Programme
          </p>
        </div>
      </div>
    </div>
  );
}

export function EducationManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: EducationDTO[];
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
  } = useCrudCollection<EducationDTO>(
    "/api/education",
    initialItems,
    onStatsRefresh
  );

  const [viewMode, setViewMode] = useState<ViewMode>("cards");
  const [sortBy, setSortBy] = useState<SortMode>("custom");
  const [query, setQuery] = useState("");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState<EducationDraft>(() =>
    emptyDraft(initialItems.length)
  );
  const [deleteTarget, setDeleteTarget] = useState<EducationDTO | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const isFilteredOrSorted = Boolean(query.trim()) || sortBy !== "custom";

  const visibleItems = useMemo(() => {
    const q = query.trim().toLowerCase();
    const filtered = q
      ? items.filter(
          (item) =>
            item.degree.toLowerCase().includes(q) ||
            item.institution.toLowerCase().includes(q) ||
            (item.badgeText || "").toLowerCase().includes(q) ||
            (item.fieldOfStudy || "").toLowerCase().includes(q) ||
            item.status.toLowerCase().includes(q)
        )
      : [...items];

    if (sortBy === "degree") {
      filtered.sort((a, b) => a.degree.localeCompare(b.degree));
    } else if (sortBy === "status") {
      filtered.sort((a, b) => a.status.localeCompare(b.status));
    } else if (sortBy === "recent") {
      filtered.sort((a, b) =>
        (b.createdAt || "").localeCompare(a.createdAt || "")
      );
    }

    return filtered;
  }, [items, query, sortBy]);

  function openCreate() {
    setEditingId(undefined);
    setDraft(emptyDraft(items.length));
    setModalOpen(true);
  }

  function openEdit(item: EducationDTO) {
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
      institution: draft.institution,
      degree: draft.degree,
      fieldOfStudy: draft.fieldOfStudy,
      startDate: draft.startDate,
      endDate: draft.endDate,
      status: draft.status,
      gpaOrGrade: draft.gpaOrGrade,
      location: draft.location,
      badgeText: draft.badgeText,
      iconKey: draft.iconKey || "graduation-cap",
      coverImageUrl: draft.coverImageUrl,
      coverImagePublicId: draft.coverImagePublicId,
      isVisible: draft.isVisible,
      achievements: linesToArray(draft.achievementsText),
      description: draft.description,
      order: resolvedOrder,
    };
    const ok = await saveItem(payload, editingId);
    if (ok) {
      setModalOpen(false);
    }
  }

  async function persistOrder(nextItems: EducationDTO[]) {
    const normalized = nextItems.map((it, idx) => ({ ...it, order: idx }));
    setItems(normalized);
    try {
      const res = await fetch("/api/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: "education",
          orderedIds: normalized.map((i) => i._id),
        }),
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Failed to save new order." });
      } else {
        setFeedback({ type: "success", text: "Education display order updated." });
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

  async function toggleVisibility(item: EducationDTO) {
    const nextVisible = !(item.isVisible !== false);
    setTogglingId(item._id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/education/${item._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          institution: item.institution,
          degree: item.degree,
          fieldOfStudy: item.fieldOfStudy || "",
          startDate: item.startDate || "",
          endDate: item.endDate || "",
          status: item.status || "Current",
          gpaOrGrade: item.gpaOrGrade || "",
          location: item.location || "",
          badgeText: item.badgeText || "",
          iconKey: item.iconKey || "graduation-cap",
          coverImageUrl: item.coverImageUrl || "",
          coverImagePublicId: item.coverImagePublicId || "",
          isVisible: nextVisible,
          achievements: item.achievements || [],
          description: item.description || "",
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
      const updated = json.data as EducationDTO;
      setItems((prev) => prev.map((it) => (it._id === item._id ? updated : it)));
      router.refresh();
      setFeedback({
        type: "success",
        text: nextVisible
          ? `"${item.degree}" is now visible on your portfolio.`
          : `"${item.degree}" is now hidden from your portfolio.`,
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
            <GraduationCap className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold tracking-tight text-[#111111] sm:text-xl">
              Education
            </h2>
            <p className="text-xs text-zinc-500">
              Add, edit, delete, and drag-and-drop reorder academic degrees and programmes.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] px-5 text-xs font-semibold text-white shadow-[0_6px_18px_rgba(124,58,237,0.28)] transition hover:brightness-110"
        >
          <Plus className="h-4 w-4" />
          Add New Education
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
            placeholder="Search education..."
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
            aria-label="Sort education records"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortMode)}
            className="h-9 rounded-full border border-[#E5E0F6] bg-[#F8F7FC] px-3.5 text-xs font-semibold text-zinc-700 outline-none transition hover:border-[#C4B5FD] focus:border-[#8B5CF6] focus:bg-white"
          >
            <option value="custom">Sort: Custom Order</option>
            <option value="degree">Sort: Title A–Z</option>
            <option value="status">Sort: Status</option>
            <option value="recent">Sort: Recently Added</option>
          </select>
        </div>
      </div>

      {/* Empty State */}
      {visibleItems.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[#C4B5FD] bg-white/80 p-12 text-center text-sm text-zinc-500">
          {items.length === 0
            ? 'No education records yet. Click "Add New Education" to create your first entry.'
            : "No education records match your current search."}
        </div>
      ) : viewMode === "cards" ? (
        /* Cards Grid View */
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleItems.map((item, visibleIdx) => {
            const masterIdx = items.findIndex((i) => i._id === item._id);
            const fallbackKeys: AboutCardIconKey[] = [
              "graduation-cap",
              "laptop",
              "cpu",
            ];
            const CardIcon = resolveAboutCardIcon(
              item.iconKey,
              fallbackKeys[visibleIdx % fallbackKeys.length]
            );
            const badgeLabel =
              item.badgeText?.trim() ||
              (item.status === "Completed" ? "Completed" : "Ongoing");
            const isVisible = item.isVisible !== false;
            const rawDegree = item.degree?.trim() || "";
            const isGenericTitle =
              !rawDegree || rawDegree.toLowerCase() === "education";
            const cardDisplayTitle = isGenericTitle
              ? item.institution
              : rawDegree;
            const cardDisplaySub = isGenericTitle
              ? item.fieldOfStudy?.trim() ||
                item.location?.trim() ||
                item.institution
              : item.institution;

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
                {/* Card Top Cover Banner */}
                <div className="relative h-36 w-full bg-zinc-900">
                  <div className="h-full w-full overflow-hidden">
                    {item.coverImageUrl ? (
                      <>
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getCloudinaryThumbnailUrl(item.coverImageUrl, 600, 320)}
                          alt=""
                          aria-hidden="true"
                          draggable={false}
                          className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-lg"
                        />
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={getCloudinaryPreviewUrl(item.coverImageUrl, 800)}
                          alt={item.degree}
                          draggable={false}
                          className={`relative z-[1] h-full w-full object-contain p-2 transition-transform duration-500 group-hover:scale-105 ${
                            isVisible ? "" : "grayscale-[45%] opacity-75"
                          }`}
                        />
                        <div className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-b from-black/25 via-transparent to-black/20" />
                      </>
                    ) : (
                      <div className={isVisible ? "h-full w-full" : "h-full w-full opacity-65"}>
                        <DefaultEducationBanner
                          iconKey={item.iconKey}
                          index={masterIdx >= 0 ? masterIdx : visibleIdx}
                        />
                      </div>
                    )}
                  </div>

                  {/* Top-left Index Pill */}
                  <span className="absolute left-3 top-3 rounded-full bg-[#18181B]/75 px-2.5 py-0.5 font-mono text-[11px] font-bold text-white shadow-xs backdrop-blur-md">
                    #{(masterIdx >= 0 ? masterIdx : visibleIdx) + 1}
                  </span>

                  {/* Top-right Badge Pill */}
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
                    <CardIcon className="h-5 w-5" />
                  </div>
                </div>

                {/* Card Content */}
                <div
                  className={`flex flex-1 flex-col px-5 pt-8 pb-4 ${
                    isVisible ? "" : "opacity-65"
                  }`}
                >
                  <h3 className="text-[15px] font-bold leading-snug text-[#111111]">
                    {cardDisplayTitle}
                  </h3>

                  <div className="mt-3 space-y-2 text-xs text-zinc-600">
                    <div className="flex items-start gap-2">
                      <Landmark className="mt-0.5 h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span className="leading-relaxed">{cardDisplaySub}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-3.5 w-3.5 shrink-0 text-zinc-400" />
                      <span>{formatPeriod(item)}</span>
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
                      aria-label={`Move ${cardDisplayTitle} left`}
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
                      aria-label={`Move ${cardDisplayTitle} right`}
                      title="Move later"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition hover:border-[#8B5CF6] hover:text-[#7C3AED] disabled:opacity-30"
                    >
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={togglingId === item._id}
                      onClick={() => toggleVisibility(item)}
                      aria-label={
                        isVisible
                          ? `Hide ${item.degree} on portfolio`
                          : `Show ${item.degree} on portfolio`
                      }
                      title={isVisible ? "Visible on site (click to hide)" : "Hidden on site (click to show)"}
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
                      aria-label={`Edit ${item.degree}`}
                      title="Edit Education"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 transition hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(item)}
                      aria-label={`Delete ${item.degree}`}
                      title="Delete Education"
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
                  <th className="px-5 py-3.5">Degree / Card</th>
                  <th className="px-5 py-3.5">Institution</th>
                  <th className="px-5 py-3.5">Period</th>
                  <th className="px-5 py-3.5">Badge</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {visibleItems.map((item, visibleIdx) => {
                  const idx = items.findIndex((i) => i._id === item._id);
                  const CardIcon = resolveAboutCardIcon(
                    item.iconKey,
                    "graduation-cap"
                  );
                  const isVisible = item.isVisible !== false;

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
                            <CardIcon className="h-4 w-4" />
                          </span>
                          <div>
                            <p className="font-semibold text-[#111111]">
                              #{idx >= 0 ? idx + 1 : visibleIdx + 1} ·{" "}
                              {!item.degree?.trim() ||
                              item.degree.trim().toLowerCase() === "education"
                                ? item.institution
                                : item.degree}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-600">
                        {item.institution}
                      </td>
                      <td className="px-5 py-3.5 text-xs text-zinc-600">
                        {formatPeriod(item)}
                      </td>
                      <td className="px-5 py-3.5">
                        <span className="rounded-full bg-[#EDE9FE] px-2.5 py-0.5 text-xs font-semibold text-[#5B21B6]">
                          {item.badgeText?.trim() ||
                            (item.status === "Completed" ? "Completed" : "Ongoing")}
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
                                ? `Hide ${item.degree}`
                                : `Show ${item.degree}`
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
                            aria-label={`Edit ${item.degree}`}
                            className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-zinc-200 bg-white text-zinc-700 hover:border-[#8B5CF6] hover:text-[#7C3AED]"
                          >
                            <Edit3 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(item)}
                            aria-label={`Delete ${item.degree}`}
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
        title={editingId ? "Edit Education Record" : "Add New Education"}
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
                  Toggle off to keep this entry saved as a draft without showing it publicly.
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

            <div className="sm:col-span-2 space-y-2.5">
              <FileUploadField
                label="Card Banner / Cover Photo (Optional)"
                folder="education"
                accept="image/jpeg,image/png,image/webp,image/avif"
                value={draft.coverImageUrl}
                onChangeUrl={(url) =>
                  setDraft((prev) => ({ ...prev, coverImageUrl: url }))
                }
                onUploaded={({ url, publicId }) =>
                  setDraft((prev) => ({
                    ...prev,
                    coverImageUrl: url,
                    coverImagePublicId: publicId,
                  }))
                }
              />
              {draft.coverImageUrl && (
                <div className="relative h-32 w-full overflow-hidden rounded-xl border border-[#DDD6FE] bg-zinc-900">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getCloudinaryThumbnailUrl(draft.coverImageUrl, 600, 320)}
                    alt=""
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover opacity-30 blur-lg"
                  />
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={getCloudinaryPreviewUrl(draft.coverImageUrl, 800)}
                    alt="Cover preview"
                    className="relative z-[1] h-full w-full object-contain p-2"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        coverImageUrl: "",
                        coverImagePublicId: "",
                      }))
                    }
                    className="absolute right-2 top-2 z-[2] rounded-full bg-black/75 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-sm hover:bg-red-600"
                  >
                    Remove Photo
                  </button>
                </div>
              )}
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Institution / School / Academy Name *</label>
              <input
                required
                placeholder="e.g. SLIIT, Badulla Central College, Britishway English Academy"
                value={draft.institution}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, institution: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Programme / Degree / Course (Optional)</label>
              <input
                placeholder="e.g. B.Sc. (Hons) in AI, A/L Physical Science, Diploma in English"
                value={draft.degree}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, degree: e.target.value }))
                }
                className={inputCls}
              />
              <p className="mt-1 text-[11px] text-zinc-500">
                Leave empty if you want the Institution / School name displayed as the main card title.
              </p>
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Card Icon (Degree / School / Course)</label>
              <div className="flex flex-wrap gap-2 rounded-xl border border-[#DDD6FE] bg-[#FAF8FF]/70 p-2.5">
                {ABOUT_CARD_ICON_OPTIONS.map((opt) => {
                  const OptIcon = resolveAboutCardIcon(opt.key, "graduation-cap");
                  const isSelected = (draft.iconKey || "graduation-cap") === opt.key;
                  return (
                    <button
                      key={opt.key}
                      type="button"
                      title={opt.label}
                      onClick={() =>
                        setDraft((prev) => ({ ...prev, iconKey: opt.key }))
                      }
                      className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
                        isSelected
                          ? "border-[#7C3AED] bg-[#7C3AED] text-white shadow-xs"
                          : "border-zinc-200 bg-white text-zinc-600 hover:border-[#8B5CF6] hover:text-[#111111]"
                      }`}
                    >
                      <OptIcon className="h-3.5 w-3.5" />
                      <span>{opt.label.split(" / ")[0]}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <label className={labelCls}>Field of Study</label>
              <input
                value={draft.fieldOfStudy}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, fieldOfStudy: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Top Pill Badge (Optional)</label>
              <input
                placeholder="e.g. Undergraduate or Applied AI & System Design"
                value={draft.badgeText}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, badgeText: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Start Date (Optional)</label>
              <input
                placeholder="Present"
                value={draft.startDate}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, startDate: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>End Date (Optional)</label>
              <input
                placeholder="Ongoing"
                value={draft.endDate}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, endDate: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div>
              <label className={labelCls}>Academic Status</label>
              <select
                value={draft.status}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    status: e.target.value as EducationDTO["status"],
                  }))
                }
                className={inputCls}
              >
                {EDUCATION_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelCls}>GPA / Grade (Optional)</label>
              <input
                value={draft.gpaOrGrade}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, gpaOrGrade: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Location</label>
              <input
                value={draft.location}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, location: e.target.value }))
                }
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className={labelCls}>Relevant Achievements (one per line)</label>
              <textarea
                rows={3}
                value={draft.achievementsText}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    achievementsText: e.target.value,
                  }))
                }
                className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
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
        title="Delete Education Record?"
        description={`Are you sure you want to delete "${
          deleteTarget ? `${deleteTarget.degree} — ${deleteTarget.institution}` : ""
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
