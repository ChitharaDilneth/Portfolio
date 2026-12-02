"use client";

import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Edit3,
  Eye,
  EyeOff,
  GripVertical,
  Loader2,
  Plus,
  Star,
  Trash2,
} from "lucide-react";
import Image from "next/image";
import { useState, type ReactNode } from "react";
import { AdminModal, ConfirmDialog } from "@/components/admin/AdminModal";
import { FileUploadField } from "@/components/admin/FileUploadField";
import { useCrudCollection } from "@/components/admin/useCrudCollection";
import { AVAILABLE_ICON_KEYS, TechIcon } from "@/components/TechIcon";
import { ABOUT_CARD_ICON_OPTIONS } from "@/lib/about-icons";
import {
  EDUCATION_STATUSES,
  EXPERIENCE_TYPES,
  SKILL_CATEGORIES,
  type CertificateDTO,
  type EducationDTO,
  type ExperienceDTO,
  type ProjectDTO,
  type SkillDTO,
  type SocialLinkDTO,
} from "@/types/portfolio";

type ReorderCollection =
  | "education"
  | "skills"
  | "projects"
  | "certificates"
  | "experience"
  | "socialLinks";

interface Column<T> {
  header: string;
  render: (item: T) => ReactNode;
}

interface ManagerShellProps<T extends { _id: string }> {
  title: string;
  subtitle: string;
  endpoint: string;
  reorderCollection?: ReorderCollection;
  initialItems: T[];
  columns: Column<T>[];
  defaultDraft: () => Record<string, unknown>;
  toDraft: (item: T) => Record<string, unknown>;
  getLabel: (item: T) => string;
  onStatsRefresh: () => Promise<void>;
  renderFormFields: (
    draft: Record<string, unknown>,
    setDraft: (next: Record<string, unknown>) => void
  ) => ReactNode;
  transformPayload?: (draft: Record<string, unknown>) => Record<string, unknown>;
}

function CollectionManager<T extends { _id: string }>({
  title,
  subtitle,
  endpoint,
  reorderCollection,
  initialItems,
  columns,
  defaultDraft,
  toDraft,
  getLabel,
  onStatsRefresh,
  renderFormFields,
  transformPayload,
}: ManagerShellProps<T>) {
  const { items, setItems, saving, deleting, feedback, setFeedback, saveItem, deleteItem } =
    useCrudCollection<T>(endpoint, initialItems, onStatsRefresh);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [draft, setDraft] = useState<Record<string, unknown>>(defaultDraft);
  const [deleteTarget, setDeleteTarget] = useState<T | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);

  function openCreate() {
    setEditingId(undefined);
    setDraft(defaultDraft());
    setModalOpen(true);
  }

  function openEdit(item: T) {
    setEditingId(item._id);
    setDraft(toDraft(item));
    setModalOpen(true);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const payload = transformPayload ? transformPayload(draft) : draft;
    const ok = await saveItem(payload, editingId);
    if (ok) {
      setModalOpen(false);
    }
  }

  async function persistOrder(nextItems: T[]) {
    setItems(nextItems);
    if (!reorderCollection) return;
    try {
      const res = await fetch("/api/reorder", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          collection: reorderCollection,
          orderedIds: nextItems.map((i) => i._id),
        }),
      });
      if (!res.ok) {
        setFeedback({ type: "error", text: "Failed to save new order." });
      } else {
        setFeedback({ type: "success", text: "Display order updated." });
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
    if (dragIndex === null || dragIndex === dropIndex) {
      setDragIndex(null);
      return;
    }
    const next = [...items];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIndex, 0, moved);
    setDragIndex(null);
    await persistOrder(next);
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-[#111111]">{title}</h2>
          <p className="text-sm text-zinc-500">{subtitle}</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#8B5CF6]"
        >
          <Plus className="h-4 w-4" />
          Add New
        </button>
      </div>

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

      {items.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-10 text-center text-sm text-zinc-500">
          No records yet. Click &ldquo;Add New&rdquo; to create your first entry.
        </div>
      ) : (
        <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-xs font-bold uppercase tracking-wider text-zinc-500">
                <tr>
                  {reorderCollection && <th className="w-24 px-4 py-3.5">Order</th>}
                  {columns.map((col) => (
                    <th key={col.header} className="px-5 py-3.5">
                      {col.header}
                    </th>
                  ))}
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {items.map((item, idx) => (
                  <tr
                    key={item._id}
                    draggable={Boolean(reorderCollection)}
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => handleDrop(idx)}
                    className={`hover:bg-zinc-50 ${
                      dragIndex === idx ? "bg-[#8B5CF6]/5" : ""
                    }`}
                  >
                    {reorderCollection && (
                      <td className="px-4 py-4">
                        <div className="inline-flex items-center gap-1">
                          <GripVertical
                            className="h-4 w-4 cursor-grab text-zinc-400"
                            aria-hidden="true"
                          />
                          <button
                            type="button"
                            onClick={() => moveRow(idx, -1)}
                            disabled={idx === 0}
                            aria-label="Move up"
                            className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30"
                          >
                            <ArrowUp className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveRow(idx, 1)}
                            disabled={idx === items.length - 1}
                            aria-label="Move down"
                            className="rounded p-1 text-zinc-500 hover:bg-zinc-200 disabled:opacity-30"
                          >
                            <ArrowDown className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    )}
                    {columns.map((col) => (
                      <td key={col.header} className="px-5 py-4 text-zinc-700">
                        {col.render(item)}
                      </td>
                    ))}
                    <td className="px-5 py-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEdit(item)}
                          aria-label={`Edit ${getLabel(item)}`}
                          className="rounded-lg border border-zinc-200 p-2 text-zinc-700 hover:border-[#8B5CF6] hover:text-[#8B5CF6]"
                        >
                          <Edit3 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(item)}
                          aria-label={`Delete ${getLabel(item)}`}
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
        open={modalOpen}
        title={editingId ? `Edit ${title}` : `Add ${title}`}
        onClose={() => setModalOpen(false)}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          {renderFormFields(draft, setDraft)}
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
              className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#111111] px-6 text-xs font-semibold text-white hover:bg-[#8B5CF6] disabled:opacity-60"
            >
              {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {editingId ? "Update Record" : "Create Record"}
            </button>
          </div>
        </form>
      </AdminModal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={`Delete ${title} Record?`}
        description={`Are you sure you want to delete "${
          deleteTarget ? getLabel(deleteTarget) : ""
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

const inputCls =
  "h-11 w-full rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#8B5CF6]";
const labelCls =
  "mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700";

const linesToArray = (v: unknown) =>
  String(v || "")
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

const commaToArray = (v: unknown) =>
  String(v || "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

export function EducationManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: EducationDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<EducationDTO>
      title="Education"
      subtitle="Add, edit, delete, and drag-and-drop reorder academic degrees and programmes."
      endpoint="/api/education"
      reorderCollection="education"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => `${item.degree} — ${item.institution}`}
      defaultDraft={() => ({
        institution: "",
        degree: "",
        fieldOfStudy: "",
        startDate: "",
        endDate: "",
        status: "Current",
        gpaOrGrade: "",
        location: "",
        badgeText: "",
        iconKey: "graduation-cap",
        achievementsText: "",
        description: "",
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        institution: item.institution,
        degree: item.degree,
        fieldOfStudy: item.fieldOfStudy || "",
        startDate: item.startDate,
        endDate: item.endDate,
        status: item.status,
        gpaOrGrade: item.gpaOrGrade || "",
        location: item.location || "",
        badgeText: item.badgeText || "",
        iconKey: item.iconKey || "graduation-cap",
        achievementsText: item.achievements.join("\n"),
        description: item.description || "",
        order: item.order,
      })}
      transformPayload={(d) => ({
        institution: d.institution,
        degree: d.degree,
        fieldOfStudy: d.fieldOfStudy,
        startDate: d.startDate,
        endDate: d.endDate,
        status: d.status,
        gpaOrGrade: d.gpaOrGrade,
        location: d.location,
        badgeText: d.badgeText,
        iconKey: d.iconKey || "graduation-cap",
        achievements: linesToArray(d.achievementsText),
        description: d.description,
        order: Number(d.order || 0),
      })}
      columns={[
        {
          header: "Degree",
          render: (e) => <span className="font-semibold text-[#111111]">{e.degree}</span>,
        },
        { header: "Institution", render: (e) => e.institution },
        {
          header: "Period",
          render: (e) =>
            e.startDate || e.endDate
              ? `${e.startDate || "—"} – ${e.endDate || "—"}`
              : "—",
        },
        {
          header: "Status",
          render: (e) => (
            <span className="rounded-full bg-[#8B5CF6]/12 px-2.5 py-0.5 text-xs font-semibold text-[#8B5CF6]">
              {e.badgeText || e.status}
            </span>
          ),
        },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Institution / Subtitle</label>
            <input
              required
              value={String(d.institution || "")}
              onChange={(e) => setD({ ...d, institution: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Degree / Card Title</label>
            <input
              required
              value={String(d.degree || "")}
              onChange={(e) => setD({ ...d, degree: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Card Icon</label>
            <select
              value={String(d.iconKey || "graduation-cap")}
              onChange={(e) => setD({ ...d, iconKey: e.target.value })}
              className={inputCls}
            >
              {ABOUT_CARD_ICON_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Field of Study</label>
            <input
              value={String(d.fieldOfStudy || "")}
              onChange={(e) => setD({ ...d, fieldOfStudy: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Bottom Pill Badge (Optional)</label>
            <input
              placeholder="e.g. Undergraduate or AI Focus Area"
              value={String(d.badgeText || "")}
              onChange={(e) => setD({ ...d, badgeText: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Start Date (Optional)</label>
            <input
              placeholder="2023"
              value={String(d.startDate || "")}
              onChange={(e) => setD({ ...d, startDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>End Date (Optional)</label>
            <input
              placeholder="2027 (Expected)"
              value={String(d.endDate || "")}
              onChange={(e) => setD({ ...d, endDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Academic Status</label>
            <select
              value={String(d.status || "Current")}
              onChange={(e) => setD({ ...d, status: e.target.value })}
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
              value={String(d.gpaOrGrade || "")}
              onChange={(e) => setD({ ...d, gpaOrGrade: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Location</label>
            <input
              value={String(d.location || "")}
              onChange={(e) => setD({ ...d, location: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Relevant Achievements (one per line)</label>
            <textarea
              rows={3}
              value={String(d.achievementsText || "")}
              onChange={(e) => setD({ ...d, achievementsText: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              rows={2}
              value={String(d.description || "")}
              onChange={(e) => setD({ ...d, description: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      )}
    />
  );
}

export function SkillsManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: SkillDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<SkillDTO>
      title="Technical Skills"
      subtitle="Categorize skills, upload custom icons, toggle public visibility, and reorder."
      endpoint="/api/skills"
      reorderCollection="skills"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => item.name}
      defaultDraft={() => ({
        name: "",
        category: SKILL_CATEGORIES[0],
        iconKey: "code",
        iconUrl: "",
        isVisible: true,
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        name: item.name,
        category: item.category,
        iconKey: item.iconKey,
        iconUrl: item.iconUrl || "",
        isVisible: item.isVisible !== false,
        order: item.order,
      })}
      columns={[
        {
          header: "Skill",
          render: (s) => (
            <span className="inline-flex items-center gap-2 font-semibold text-[#111111]">
              {s.iconUrl ? (
                <span className="relative h-5 w-5 overflow-hidden rounded">
                  <Image src={s.iconUrl} alt={s.name} fill sizes="20px" className="object-contain" />
                </span>
              ) : (
                <TechIcon iconKey={s.iconKey} className="h-4 w-4 text-[#8B5CF6]" />
              )}
              {s.name}
            </span>
          ),
        },
        { header: "Category", render: (s) => s.category },
        {
          header: "Visibility",
          render: (s) => (
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                s.isVisible !== false
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-zinc-100 text-zinc-500"
              }`}
            >
              {s.isVisible !== false ? (
                <>
                  <Eye className="h-3 w-3" /> Visible
                </>
              ) : (
                <>
                  <EyeOff className="h-3 w-3" /> Hidden
                </>
              )}
            </span>
          ),
        },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Skill Name</label>
            <input
              required
              value={String(d.name || "")}
              onChange={(e) => setD({ ...d, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <select
              value={String(d.category || SKILL_CATEGORIES[0])}
              onChange={(e) => setD({ ...d, category: e.target.value })}
              className={inputCls}
            >
              {SKILL_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Built-in Icon</label>
            <select
              value={String(d.iconKey || "code")}
              onChange={(e) => setD({ ...d, iconKey: e.target.value })}
              className={inputCls}
            >
              {AVAILABLE_ICON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
          </div>
          <div className="sm:col-span-2">
            <FileUploadField
              label="Custom Skill Icon Upload (Optional PNG/WebP/JPEG)"
              folder="icons"
              accept="image/png,image/jpeg,image/webp,image/avif"
              value={String(d.iconUrl || "")}
              onChangeUrl={(url) => setD({ ...d, iconUrl: url })}
              onUploaded={({ url }) => setD({ ...d, iconUrl: url })}
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="skill-visible-toggle"
              type="checkbox"
              checked={d.isVisible !== false}
              onChange={(e) => setD({ ...d, isVisible: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <label htmlFor="skill-visible-toggle" className="text-sm font-medium text-[#111111]">
              Show this skill on the public portfolio
            </label>
          </div>
        </div>
      )}
    />
  );
}

export function ProjectsManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: ProjectDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<ProjectDTO>
      title="Projects"
      subtitle="Manage portfolio projects, thumbnails, featured flags, and drag-and-drop display order."
      endpoint="/api/projects"
      reorderCollection="projects"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => item.title}
      defaultDraft={() => ({
        title: "",
        slug: "",
        summary: "",
        description: "",
        thumbnailUrl: "/images/project-placeholder.svg",
        thumbnailPublicId: "",
        technologiesText: "",
        githubUrl: "",
        liveDemoUrl: "",
        category: "Full-Stack Web",
        completionDate: "",
        featured: false,
        highlightsText: "",
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        title: item.title,
        slug: item.slug,
        summary: item.summary,
        description: item.description,
        thumbnailUrl: item.thumbnailUrl,
        thumbnailPublicId: item.thumbnailPublicId || "",
        technologiesText: item.technologies.join(", "),
        githubUrl: item.githubUrl || "",
        liveDemoUrl: item.liveDemoUrl || "",
        category: item.category,
        completionDate: item.completionDate,
        featured: item.featured,
        highlightsText: item.highlights.join("\n"),
        order: item.order,
      })}
      transformPayload={(d) => ({
        title: d.title,
        ...(d.slug ? { slug: d.slug } : {}),
        summary: d.summary,
        description: d.description,
        thumbnailUrl: d.thumbnailUrl,
        thumbnailPublicId: d.thumbnailPublicId,
        technologies: commaToArray(d.technologiesText),
        githubUrl: d.githubUrl,
        liveDemoUrl: d.liveDemoUrl,
        category: d.category,
        completionDate: d.completionDate,
        featured: Boolean(d.featured),
        highlights: linesToArray(d.highlightsText),
        order: Number(d.order || 0),
      })}
      columns={[
        {
          header: "Project",
          render: (p) => (
            <div className="flex items-center gap-2 font-semibold text-[#111111]">
              {p.featured && <Star className="h-3.5 w-3.5 fill-[#8B5CF6] text-[#8B5CF6]" />}
              {p.title}
            </div>
          ),
        },
        { header: "Category", render: (p) => p.category },
        { header: "Completed", render: (p) => p.completionDate },
        {
          header: "Tech Stack",
          render: (p) => p.technologies.slice(0, 3).join(", "),
        },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Project Title</label>
            <input
              required
              value={String(d.title || "")}
              onChange={(e) => setD({ ...d, title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Category</label>
            <input
              required
              placeholder="Full-Stack Web"
              value={String(d.category || "")}
              onChange={(e) => setD({ ...d, category: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Completion Date</label>
            <input
              required
              placeholder="2026-08"
              value={String(d.completionDate || "")}
              onChange={(e) => setD({ ...d, completionDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Short Summary</label>
            <input
              required
              value={String(d.summary || "")}
              onChange={(e) => setD({ ...d, summary: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Full Description</label>
            <textarea
              required
              rows={4}
              value={String(d.description || "")}
              onChange={(e) => setD({ ...d, description: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="sm:col-span-2">
            <FileUploadField
              label="Project Thumbnail"
              folder="projects"
              accept="image/jpeg,image/png,image/webp,image/avif"
              value={String(d.thumbnailUrl || "")}
              onChangeUrl={(url) => setD({ ...d, thumbnailUrl: url })}
              onUploaded={({ url, publicId }) =>
                setD({ ...d, thumbnailUrl: url, thumbnailPublicId: publicId })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Technologies Used (comma-separated)</label>
            <input
              required
              placeholder="Next.js, TypeScript, MongoDB"
              value={String(d.technologiesText || "")}
              onChange={(e) => setD({ ...d, technologiesText: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>GitHub Repository URL</label>
            <input
              value={String(d.githubUrl || "")}
              onChange={(e) => setD({ ...d, githubUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Live Demo URL</label>
            <input
              value={String(d.liveDemoUrl || "")}
              onChange={(e) => setD({ ...d, liveDemoUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Key Highlights (one per line)</label>
            <textarea
              rows={3}
              value={String(d.highlightsText || "")}
              onChange={(e) => setD({ ...d, highlightsText: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="project-featured-toggle"
              type="checkbox"
              checked={Boolean(d.featured)}
              onChange={(e) => setD({ ...d, featured: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <label htmlFor="project-featured-toggle" className="text-sm font-medium text-[#111111]">
              Feature this project on the portfolio
            </label>
          </div>
        </div>
      )}
    />
  );
}

export function CertificatesManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: CertificateDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<CertificateDTO>
      title="Certificates"
      subtitle="Upload and manage verified credentials, PDFs, verification links, and order."
      endpoint="/api/certificates"
      reorderCollection="certificates"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => item.name}
      defaultDraft={() => ({
        name: "",
        issuingOrganization: "",
        issueDate: "",
        credentialId: "",
        verificationUrl: "",
        fileUrl: "/images/certificate-placeholder.svg",
        filePublicId: "",
        fileType: "image",
        description: "",
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        name: item.name,
        issuingOrganization: item.issuingOrganization,
        issueDate: item.issueDate,
        credentialId: item.credentialId || "",
        verificationUrl: item.verificationUrl || "",
        fileUrl: item.fileUrl,
        filePublicId: item.filePublicId || "",
        fileType: item.fileType,
        description: item.description || "",
        order: item.order,
      })}
      columns={[
        {
          header: "Certificate",
          render: (c) => <span className="font-semibold text-[#111111]">{c.name}</span>,
        },
        { header: "Issuer", render: (c) => c.issuingOrganization },
        { header: "Date", render: (c) => c.issueDate },
        { header: "Type", render: (c) => c.fileType.toUpperCase() },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label className={labelCls}>Certificate Name</label>
            <input
              required
              value={String(d.name || "")}
              onChange={(e) => setD({ ...d, name: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Issuing Organisation</label>
            <input
              required
              value={String(d.issuingOrganization || "")}
              onChange={(e) => setD({ ...d, issuingOrganization: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Issue Date</label>
            <input
              required
              placeholder="2026-06"
              value={String(d.issueDate || "")}
              onChange={(e) => setD({ ...d, issueDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Credential ID</label>
            <input
              value={String(d.credentialId || "")}
              onChange={(e) => setD({ ...d, credentialId: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Verification URL</label>
            <input
              value={String(d.verificationUrl || "")}
              onChange={(e) => setD({ ...d, verificationUrl: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <FileUploadField
              label="Certificate Image or PDF"
              folder="certificates"
              accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
              value={String(d.fileUrl || "")}
              onChangeUrl={(url) => setD({ ...d, fileUrl: url })}
              onUploaded={({ url, publicId, fileType }) =>
                setD({ ...d, fileUrl: url, filePublicId: publicId, fileType })
              }
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              rows={2}
              value={String(d.description || "")}
              onChange={(e) => setD({ ...d, description: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      )}
    />
  );
}

export function ExperienceManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: ExperienceDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<ExperienceDTO>
      title="Experience & Activities"
      subtitle="Add and reorder real internships, hackathons, volunteer roles, workshops, and leadership activities."
      endpoint="/api/experience"
      reorderCollection="experience"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => `${item.title} @ ${item.organization}`}
      defaultDraft={() => ({
        title: "",
        organization: "",
        type: EXPERIENCE_TYPES[0],
        startDate: "",
        endDate: "",
        isCurrent: false,
        location: "",
        description: "",
        highlightsText: "",
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        title: item.title,
        organization: item.organization,
        type: item.type,
        startDate: item.startDate,
        endDate: item.endDate,
        isCurrent: item.isCurrent,
        location: item.location || "",
        description: item.description,
        highlightsText: item.highlights.join("\n"),
        order: item.order,
      })}
      transformPayload={(d) => ({
        title: d.title,
        organization: d.organization,
        type: d.type,
        startDate: d.startDate,
        endDate: d.endDate,
        isCurrent: Boolean(d.isCurrent),
        location: d.location,
        description: d.description,
        highlights: linesToArray(d.highlightsText),
        order: Number(d.order || 0),
      })}
      columns={[
        {
          header: "Role / Activity",
          render: (x) => <span className="font-semibold text-[#111111]">{x.title}</span>,
        },
        { header: "Organisation", render: (x) => x.organization },
        { header: "Type", render: (x) => x.type },
        {
          header: "Dates",
          render: (x) => `${x.startDate} – ${x.isCurrent ? "Present" : x.endDate}`,
        },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Title / Role</label>
            <input
              required
              value={String(d.title || "")}
              onChange={(e) => setD({ ...d, title: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Organisation / Event</label>
            <input
              required
              value={String(d.organization || "")}
              onChange={(e) => setD({ ...d, organization: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Category Type</label>
            <select
              value={String(d.type || EXPERIENCE_TYPES[0])}
              onChange={(e) => setD({ ...d, type: e.target.value })}
              className={inputCls}
            >
              {EXPERIENCE_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={labelCls}>Location</label>
            <input
              value={String(d.location || "")}
              onChange={(e) => setD({ ...d, location: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Start Date</label>
            <input
              required
              placeholder="2026-01"
              value={String(d.startDate || "")}
              onChange={(e) => setD({ ...d, startDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>End Date</label>
            <input
              required
              placeholder="2026-06"
              value={String(d.endDate || "")}
              onChange={(e) => setD({ ...d, endDate: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="flex items-center gap-2 sm:col-span-2">
            <input
              id="exp-current-toggle"
              type="checkbox"
              checked={Boolean(d.isCurrent)}
              onChange={(e) => setD({ ...d, isCurrent: e.target.checked })}
              className="h-4 w-4 accent-[#8B5CF6]"
            />
            <label htmlFor="exp-current-toggle" className="text-sm font-medium text-[#111111]">
              Currently ongoing
            </label>
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Description</label>
            <textarea
              required
              rows={3}
              value={String(d.description || "")}
              onChange={(e) => setD({ ...d, description: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>Highlights (one per line)</label>
            <textarea
              rows={3}
              value={String(d.highlightsText || "")}
              onChange={(e) => setD({ ...d, highlightsText: e.target.value })}
              className="w-full rounded-xl border border-zinc-300 p-3 text-sm outline-none focus:border-[#8B5CF6]"
            />
          </div>
        </div>
      )}
    />
  );
}

export function SocialLinksManager({
  initialItems,
  onStatsRefresh,
}: {
  initialItems: SocialLinkDTO[];
  onStatsRefresh: () => Promise<void>;
}) {
  return (
    <CollectionManager<SocialLinkDTO>
      title="Social Links"
      subtitle="Manage and reorder Email, GitHub, LinkedIn, and other professional links."
      endpoint="/api/social-links"
      reorderCollection="socialLinks"
      initialItems={initialItems}
      onStatsRefresh={onStatsRefresh}
      getLabel={(item) => `${item.platform} (${item.label})`}
      defaultDraft={() => ({
        platform: "",
        label: "",
        url: "",
        iconKey: "globe",
        isPrimary: true,
        order: initialItems.length,
      })}
      toDraft={(item) => ({
        platform: item.platform,
        label: item.label,
        url: item.url,
        iconKey: item.iconKey,
        isPrimary: item.isPrimary,
        order: item.order,
      })}
      columns={[
        {
          header: "Platform",
          render: (s) => (
            <span className="inline-flex items-center gap-2 font-semibold text-[#111111]">
              <TechIcon iconKey={s.iconKey} className="h-4 w-4 text-[#8B5CF6]" />
              {s.platform}
            </span>
          ),
        },
        { header: "Display Label", render: (s) => s.label },
        { header: "URL", render: (s) => <span className="truncate font-mono text-xs">{s.url}</span> },
      ]}
      renderFormFields={(d, setD) => (
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={labelCls}>Platform</label>
            <input
              required
              placeholder="GitHub"
              value={String(d.platform || "")}
              onChange={(e) => setD({ ...d, platform: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Display Label</label>
            <input
              required
              placeholder="github.com/username"
              value={String(d.label || "")}
              onChange={(e) => setD({ ...d, label: e.target.value })}
              className={inputCls}
            />
          </div>
          <div className="sm:col-span-2">
            <label className={labelCls}>URL</label>
            <input
              required
              placeholder="https://github.com/username"
              value={String(d.url || "")}
              onChange={(e) => setD({ ...d, url: e.target.value })}
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Icon</label>
            <select
              value={String(d.iconKey || "globe")}
              onChange={(e) => setD({ ...d, iconKey: e.target.value })}
              className={inputCls}
            >
              {AVAILABLE_ICON_KEYS.map((key) => (
                <option key={key} value={key}>
                  {key}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    />
  );
}
