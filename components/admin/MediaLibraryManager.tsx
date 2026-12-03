"use client";

import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Cloud,
  Copy,
  Crop,
  Eye,
  FolderOpen,
  Grid3X3,
  Image as ImageIcon,
  List,
  Loader2,
  RefreshCw,
  Replace,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ImageEditorModal } from "@/components/admin/ImageEditorModal";
import { uploadMediaWithProgress } from "@/lib/cloudinary-client";
import {
  CLOUDINARY_FOLDER_LABELS,
  folderToMediaCategory,
  getCloudinaryPreviewUrl,
  getCloudinaryThumbnailUrl,
  resolveCloudinaryFolder,
} from "@/lib/cloudinary-url";
import {
  CLOUDINARY_FOLDERS,
  type CloudinaryFolder,
  type MediaAssetDTO,
  type MediaCategory,
} from "@/types/portfolio";

const CATEGORY_LABELS: Record<MediaCategory, string> = {
  profile: "Profile Photographs",
  education: "Education Cards",
  certificates: "Certificates",
  projects: "Project Thumbnails",
  about: "About Section Images",
  general: "General Portfolio Media",
  "hero-background": "Hero Backgrounds",
  branding: "Branding Images",
  "section-background": "Custom Section Backgrounds",
  icons: "Skill Icons",
  other: "Other Portfolio Media",
};

function formatBytes(bytes: number): string {
  if (!bytes) return "—";
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

interface MediaLibraryManagerProps {
  onSelectMode?: boolean;
  onSelectAsset?: (asset: MediaAssetDTO) => void;
}

export function MediaLibraryManager({
  onSelectMode = false,
  onSelectAsset,
}: MediaLibraryManagerProps) {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [folderFilter, setFolderFilter] = useState<"all" | CloudinaryFolder>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadFolder, setUploadFolder] = useState<CloudinaryFolder>("portfolio/projects");
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [migrating, setMigrating] = useState(false);
  const [replacingId, setReplacingId] = useState<string | null>(null);
  const [editingAsset, setEditingAsset] = useState<MediaAssetDTO | null>(null);
  const [previewAsset, setPreviewAsset] = useState<MediaAssetDTO | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    asset: MediaAssetDTO;
    usedIn: string[];
  } | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const replaceInputRef = useRef<HTMLInputElement | null>(null);
  const replaceTargetRef = useRef<MediaAssetDTO | null>(null);

  const loadAssets = useCallback(async (sync = false) => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (sync) params.set("sync", "1");
      const res = await fetch(`/api/media?${params.toString()}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setAssets(json.data);
      }
    } catch {
      setFeedback({ type: "error", text: "Failed to load Media Library." });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch("/api/media?sync=1")
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (!cancelled && ok && json.success) {
          setAssets(json.data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFeedback({ type: "error", text: "Failed to load Media Library." });
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleUploadNew(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadProgress(4);
    setFeedback(null);
    try {
      const result = await uploadMediaWithProgress({
        file,
        folder: uploadFolder,
        category: folderToMediaCategory(uploadFolder),
        onProgress: (pct) => setUploadProgress(pct),
      });

      setFeedback({
        type: "success",
        text: result.deduplicated
          ? `Reused existing identical file in ${result.folder} (duplicate upload avoided).`
          : `Uploaded to ${result.folder} (${result.storage === "cloudinary" ? "Cloudinary" : "Local"}).`,
      });
      await loadAssets(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Upload failed.",
      });
    } finally {
      setUploading(false);
      setUploadProgress(0);
      e.target.value = "";
    }
  }

  function triggerReplaceFilePick(asset: MediaAssetDTO) {
    replaceTargetRef.current = asset;
    replaceInputRef.current?.click();
  }

  async function handleReplaceFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    const target = replaceTargetRef.current;
    if (!file || !target) return;

    const targetFolder = target.folder || resolveCloudinaryFolder(target.category);
    setReplacingId(target._id);
    setUploadProgress(4);
    setFeedback(null);

    try {
      const result = await uploadMediaWithProgress({
        file,
        folder: targetFolder,
        category: target.category,
        replaceAssetId: target._id,
        skipDedupe: true,
        onProgress: (pct) => setUploadProgress(pct),
      });

      setFeedback({
        type: "success",
        text: `Replaced "${target.title}" cleanly in ${result.folder}. All linked references updated.`,
      });
      if (previewAsset?._id === target._id && result.asset) {
        setPreviewAsset(result.asset);
      }
      await loadAssets(false);
    } catch (err) {
      setFeedback({
        type: "error",
        text: err instanceof Error ? err.message : "Failed to replace image.",
      });
    } finally {
      setReplacingId(null);
      setUploadProgress(0);
      replaceTargetRef.current = null;
      e.target.value = "";
    }
  }

  async function handleCopyUrl(asset: MediaAssetDTO) {
    try {
      await navigator.clipboard.writeText(asset.url);
      setCopiedId(asset._id);
      setFeedback({ type: "success", text: `Copied URL for "${asset.title}".` });
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      setFeedback({ type: "error", text: "Unable to copy URL to clipboard." });
    }
  }

  async function handleDelete(asset: MediaAssetDTO, force = false) {
    setDeleting(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/media/${asset._id}${force ? "?force=true" : ""}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (res.status === 409) {
        setDeleteConfirm({
          asset,
          usedIn: Array.isArray(json.data) ? json.data : asset.usedIn || ["Portfolio"],
        });
        return;
      }
      if (!res.ok || !json.success) {
        setFeedback({ type: "error", text: json.error || "Failed to delete asset." });
        return;
      }
      setDeleteConfirm(null);
      if (previewAsset?._id === asset._id) {
        setPreviewAsset(null);
      }
      setAssets((prev) => prev.filter((a) => a._id !== asset._id));
      setFeedback({
        type: "success",
        text:
          asset.storage === "cloudinary"
            ? `"${asset.title}" deleted from Cloudinary and Media Library.`
            : `"${asset.title}" removed from Media Library.`,
      });
    } catch {
      setFeedback({ type: "error", text: "Network error while deleting asset." });
    } finally {
      setDeleting(false);
    }
  }

  const localAssets = assets.filter(
    (a) => a.storage === "local" || a.url.startsWith("/uploads/")
  );

  async function handleMigrateLocalAssets() {
    setMigrating(true);
    setFeedback(null);
    try {
      const res = await fetch("/api/media/migrate", { method: "POST" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setFeedback({
          type: "error",
          text: json.error || "Failed to migrate local assets to Cloudinary.",
        });
        return;
      }
      const { migratedCount, reusedCount, updatedReferencesCount, skippedMissingFiles } =
        json.data as {
          migratedCount: number;
          reusedCount: number;
          updatedReferencesCount: number;
          skippedMissingFiles: Array<{ url: string }>;
        };
      const skippedText =
        skippedMissingFiles.length > 0
          ? ` (${skippedMissingFiles.length} missing local files skipped cleanly.)`
          : "";
      setFeedback({
        type: "success",
        text: `Migrated ${migratedCount} local files to Cloudinary (${reusedCount} deduplicated, ${updatedReferencesCount} portfolio references updated).${skippedText}`,
      });
      await loadAssets(true);
    } catch {
      setFeedback({
        type: "error",
        text: "Network error while migrating local media to Cloudinary.",
      });
    } finally {
      setMigrating(false);
    }
  }

  const getAssetFolder = (a: MediaAssetDTO): CloudinaryFolder =>
    (a.folder as CloudinaryFolder) || resolveCloudinaryFolder(a.category);

  const filtered = assets.filter((a) => {
    const assetFolder = getAssetFolder(a);
    const folderOk = folderFilter === "all" || assetFolder === folderFilter;
    const q = searchQuery.trim().toLowerCase();
    const searchOk =
      !q ||
      a.title.toLowerCase().includes(q) ||
      a.url.toLowerCase().includes(q) ||
      a.publicId.toLowerCase().includes(q) ||
      assetFolder.toLowerCase().includes(q) ||
      (a.altText || "").toLowerCase().includes(q);
    return folderOk && searchOk;
  });

  return (
    <div className="space-y-5">
      {/* Hidden input for Replace action */}
      <input
        ref={replaceInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif,image/x-icon,image/vnd.microsoft.icon,application/pdf"
        onChange={handleReplaceFileChange}
        className="hidden"
      />

      {!onSelectMode && (
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-[#111111]">Media Library</h2>
            <p className="text-sm text-zinc-500">
              Signed Cloudinary storage organized by portfolio folders, with preview, replace, crop, URL copy, and safe delete.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={uploadFolder}
              onChange={(e) => setUploadFolder(e.target.value as CloudinaryFolder)}
              aria-label="Target Cloudinary folder"
              className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold outline-none"
            >
              {CLOUDINARY_FOLDERS.map((folder) => (
                <option key={folder} value={folder}>
                  {folder} ({CLOUDINARY_FOLDER_LABELS[folder]})
                </option>
              ))}
            </select>
            <label className="inline-flex h-10 cursor-pointer items-center gap-2 rounded-full bg-[#111111] px-5 text-xs font-semibold text-white transition-colors hover:bg-[#8B5CF6]">
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>{uploadProgress > 0 ? `${uploadProgress}%` : "Uploading..."}</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Upload Media
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,image/x-icon,image/vnd.microsoft.icon,application/pdf"
                onChange={handleUploadNew}
                disabled={uploading}
                className="hidden"
              />
            </label>
          </div>
        </div>
      )}

      {(uploading || replacingId) && (
        <div className="rounded-2xl border border-[#DDD6FE] bg-white p-3.5 shadow-2xs">
          <div className="flex items-center justify-between text-xs font-semibold text-[#6D28D9]">
            <span>
              {replacingId
                ? "Replacing asset on Cloudinary & updating references..."
                : `Uploading to ${uploadFolder}...`}
            </span>
            <span className="font-mono">{uploadProgress}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] transition-all duration-150"
              style={{ width: `${uploadProgress}%` }}
            />
          </div>
        </div>
      )}

      {feedback && (
        <div
          className={`flex items-center justify-between gap-2.5 rounded-2xl border p-3.5 text-xs font-medium ${
            feedback.type === "success"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-red-200 bg-red-50 text-red-800"
          }`}
        >
          <span className="flex items-center gap-2">
            {feedback.type === "success" ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss notification"
            className="rounded-full p-1 opacity-70 hover:opacity-100"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {!onSelectMode && localAssets.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 p-3.5 text-xs text-amber-950">
          <div className="flex items-start gap-2.5">
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
            <div>
              <p className="font-bold">
                {localAssets.length} legacy local `/uploads/` asset{localAssets.length === 1 ? "" : "s"} detected
              </p>
              <p className="text-amber-800">
                Migrate existing local images to Cloudinary so they load reliably on Vercel production.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled={migrating}
            onClick={handleMigrateLocalAssets}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#8B5CF6] disabled:opacity-60"
          >
            {migrating ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Migrating...
              </>
            ) : (
              <>
                <Cloud className="h-3.5 w-3.5" />
                Migrate to Cloudinary
              </>
            )}
          </button>
        </div>
      )}

      {/* Folder Filter Pills */}
      <div className="flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setFolderFilter("all")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            folderFilter === "all"
              ? "bg-[#111111] text-white"
              : "border border-zinc-200 bg-white text-zinc-700 hover:border-[#8B5CF6]"
          }`}
        >
          <FolderOpen className="h-3.5 w-3.5" />
          All Folders ({assets.length})
        </button>
        {CLOUDINARY_FOLDERS.map((folder) => {
          const count = assets.filter((a) => getAssetFolder(a) === folder).length;
          const active = folderFilter === folder;
          return (
            <button
              key={folder}
              type="button"
              onClick={() => setFolderFilter(folder)}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                active
                  ? "bg-[#8B5CF6] text-white"
                  : "border border-zinc-200 bg-white text-zinc-700 hover:border-[#8B5CF6]"
              }`}
            >
              <span>{CLOUDINARY_FOLDER_LABELS[folder]}</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                  active ? "bg-white/20 text-white" : "bg-zinc-100 text-zinc-600"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Search, Folder Select & View Mode Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-white p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, folder, public ID, or URL..."
            className="h-10 w-full rounded-xl border border-zinc-300 bg-white pl-9 pr-3 text-xs outline-none focus:border-[#8B5CF6]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={folderFilter}
            onChange={(e) => setFolderFilter(e.target.value as "all" | CloudinaryFolder)}
            aria-label="Filter media by Cloudinary folder"
            className="h-10 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold outline-none"
          >
            <option value="all">All Folders ({assets.length})</option>
            {CLOUDINARY_FOLDERS.map((folder) => (
              <option key={folder} value={folder}>
                {folder}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => loadAssets(true)}
            title="Sync existing portfolio media"
            className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-zinc-700 hover:border-[#8B5CF6]"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
            Sync
          </button>

          <div className="flex rounded-xl border border-zinc-300 bg-zinc-50 p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Grid view"
              className={`rounded-lg p-2 ${
                viewMode === "grid" ? "bg-[#111111] text-white" : "text-zinc-600"
              }`}
            >
              <Grid3X3 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              aria-label="List view"
              className={`rounded-lg p-2 ${
                viewMode === "list" ? "bg-[#111111] text-white" : "text-zinc-600"
              }`}
            >
              <List className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Assets Display */}
      {loading ? (
        <div className="flex items-center justify-center rounded-3xl border border-zinc-200 bg-white p-14 text-sm text-zinc-500">
          <Loader2 className="mr-2 h-4 w-4 animate-spin" /> Loading media library...
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-zinc-300 bg-white p-12 text-center text-sm text-zinc-500">
          No media assets match your current filter. Upload an image above to get started.
        </div>
      ) : viewMode === "grid" ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => {
            const inUse = (asset.usedIn?.length ?? 0) > 0;
            const assetFolder = getAssetFolder(asset);
            const thumbUrl =
              asset.fileType === "image"
                ? getCloudinaryThumbnailUrl(asset.url, 560, 350)
                : asset.url;
            return (
              <div
                key={asset._id}
                className="flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-xs transition-all hover:border-[#8B5CF6]/60"
              >
                <div
                  onClick={() => setPreviewAsset(asset)}
                  className="group relative aspect-[16/10] cursor-pointer overflow-hidden bg-zinc-100"
                >
                  {asset.fileType === "pdf" ? (
                    <div className="flex h-full items-center justify-center text-xs font-bold text-zinc-500">
                      PDF DOCUMENT
                    </div>
                  ) : (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={thumbUrl}
                      alt={asset.altText || asset.title}
                      loading="lazy"
                      onError={(e) => {
                        const img = e.currentTarget;
                        if (img.dataset.fallbackApplied) return;
                        img.dataset.fallbackApplied = "1";
                        img.src = "/images/project-placeholder.svg";
                      }}
                      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                    />
                  )}

                  <span className="absolute left-2.5 top-2.5 rounded-full bg-black/75 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white">
                    {assetFolder}
                  </span>

                  {inUse && (
                    <span className="absolute right-2.5 top-2.5 rounded-full bg-emerald-600 px-2 py-0.5 text-[10px] font-bold text-white">
                      In Use ({asset.usedIn?.length})
                    </span>
                  )}

                  {asset.storage === "cloudinary" && (
                    <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 rounded-full bg-sky-600/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                      <Cloud className="h-2.5 w-2.5" />
                      Cloudinary
                    </span>
                  )}
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <p className="truncate text-sm font-bold text-[#111111]">{asset.title}</p>
                    <p className="mt-1 font-mono text-[11px] text-zinc-500">
                      {asset.width && asset.height
                        ? `${asset.width}×${asset.height}px`
                        : "Dimensions auto"}{" "}
                      · {formatBytes(asset.bytes)} ·{" "}
                      {new Date(asset.createdAt).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-1.5 border-t border-zinc-100 pt-3">
                    {onSelectMode && onSelectAsset ? (
                      <button
                        type="button"
                        onClick={() => onSelectAsset(asset)}
                        className="inline-flex h-8 flex-1 items-center justify-center rounded-full bg-[#8B5CF6] px-3 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                      >
                        Use Image
                      </button>
                    ) : null}

                    <button
                      type="button"
                      onClick={() => setPreviewAsset(asset)}
                      title="Preview image"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-semibold text-zinc-700 hover:border-[#8B5CF6]"
                    >
                      <Eye className="h-3 w-3" />
                      Preview
                    </button>

                    <button
                      type="button"
                      onClick={() => handleCopyUrl(asset)}
                      title="Copy URL"
                      className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-semibold text-zinc-700 hover:border-[#8B5CF6]"
                    >
                      <Copy className="h-3 w-3" />
                      {copiedId === asset._id ? "Copied" : "Copy"}
                    </button>

                    {!onSelectMode && (
                      <button
                        type="button"
                        disabled={replacingId === asset._id}
                        onClick={() => triggerReplaceFilePick(asset)}
                        title="Replace image"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-semibold text-zinc-700 hover:border-[#8B5CF6] disabled:opacity-50"
                      >
                        {replacingId === asset._id ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          <Replace className="h-3 w-3" />
                        )}
                        Replace
                      </button>
                    )}

                    {asset.fileType === "image" && (
                      <button
                        type="button"
                        onClick={() => setEditingAsset(asset)}
                        title="Edit / Crop"
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-zinc-200 px-2.5 text-[11px] font-semibold text-zinc-700 hover:border-[#8B5CF6]"
                      >
                        <Crop className="h-3 w-3" />
                        Crop
                      </button>
                    )}

                    {!onSelectMode && (
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirm({
                            asset,
                            usedIn: asset.usedIn || [],
                          })
                        }
                        title="Delete media"
                        className="ml-auto inline-flex h-8 items-center rounded-lg border border-zinc-200 px-2 text-red-600 hover:bg-red-50"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[11px] font-bold uppercase tracking-wider text-zinc-600">
                <tr>
                  <th className="px-4 py-3">Asset</th>
                  <th className="px-4 py-3">Folder</th>
                  <th className="px-4 py-3">Size &amp; Dims</th>
                  <th className="px-4 py-3">Usage</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filtered.map((asset) => {
                  const assetFolder = getAssetFolder(asset);
                  return (
                    <tr key={asset._id} className="hover:bg-zinc-50">
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => setPreviewAsset(asset)}
                            className="h-10 w-14 shrink-0 overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100"
                          >
                            {asset.fileType === "image" ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={getCloudinaryThumbnailUrl(asset.url, 160, 110)}
                                alt={asset.title}
                                loading="lazy"
                                className="h-full w-full object-cover"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center text-[9px] font-bold text-zinc-500">
                                PDF
                              </div>
                            )}
                          </button>
                          <div className="min-w-0">
                            <p className="truncate font-bold text-[#111111]">{asset.title}</p>
                            <p className="max-w-xs truncate font-mono text-[10px] text-zinc-500">
                              {asset.url}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3 font-mono text-[11px] font-medium text-zinc-700">
                        {assetFolder}
                      </td>
                      <td className="px-4 py-3 font-mono text-zinc-500">
                        {formatBytes(asset.bytes)}
                        {asset.width && asset.height ? ` · ${asset.width}×${asset.height}` : ""}
                      </td>
                      <td className="px-4 py-3">
                        {(asset.usedIn?.length ?? 0) > 0 ? (
                          <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800">
                            Used ({asset.usedIn?.length})
                          </span>
                        ) : (
                          <span className="text-zinc-400">Unused</span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          {onSelectMode && onSelectAsset && (
                            <button
                              type="button"
                              onClick={() => onSelectAsset(asset)}
                              className="rounded-lg bg-[#8B5CF6] px-2.5 py-1 text-[11px] font-semibold text-white"
                            >
                              Use
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setPreviewAsset(asset)}
                            className="rounded-lg border border-zinc-200 px-2 py-1 font-semibold text-zinc-700"
                          >
                            Preview
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyUrl(asset)}
                            className="rounded-lg border border-zinc-200 px-2 py-1 font-semibold text-zinc-700"
                          >
                            {copiedId === asset._id ? "Copied" : "Copy"}
                          </button>
                          {!onSelectMode && (
                            <button
                              type="button"
                              disabled={replacingId === asset._id}
                              onClick={() => triggerReplaceFilePick(asset)}
                              className="rounded-lg border border-zinc-200 px-2 py-1 font-semibold text-zinc-700"
                            >
                              Replace
                            </button>
                          )}
                          {asset.fileType === "image" && (
                            <button
                              type="button"
                              onClick={() => setEditingAsset(asset)}
                              className="rounded-lg border border-zinc-200 px-2 py-1 font-semibold text-zinc-700"
                            >
                              Edit
                            </button>
                          )}
                          {!onSelectMode && (
                            <button
                              type="button"
                              onClick={() =>
                                setDeleteConfirm({
                                  asset,
                                  usedIn: asset.usedIn || [],
                                })
                              }
                              className="rounded-lg border border-zinc-200 p-1 text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          )}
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

      {/* Preview Modal */}
      {previewAsset && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/75 p-4"
          onClick={() => setPreviewAsset(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-2xl overflow-hidden rounded-3xl bg-white p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h3 className="truncate text-base font-bold text-[#111111]">
                  {previewAsset.title}
                </h3>
                <p className="mt-0.5 truncate font-mono text-[11px] text-zinc-500">
                  {getAssetFolder(previewAsset)} · {previewAsset.publicId}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setPreviewAsset(null)}
                aria-label="Close preview"
                className="rounded-full border border-zinc-200 p-1.5 text-zinc-500"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="relative max-h-[55vh] overflow-hidden rounded-2xl bg-zinc-950">
              {previewAsset.fileType === "image" ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getCloudinaryPreviewUrl(previewAsset.url, 1400)}
                  alt={previewAsset.altText || previewAsset.title}
                  className="mx-auto max-h-[55vh] object-contain"
                />
              ) : (
                <iframe
                  src={previewAsset.url}
                  title={previewAsset.title}
                  className="h-[55vh] w-full"
                />
              )}
            </div>

            <div className="mt-4 grid gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-xs text-zinc-700 sm:grid-cols-3">
              <div>
                <span className="font-semibold text-zinc-500">Dimensions:</span>{" "}
                {previewAsset.width && previewAsset.height
                  ? `${previewAsset.width}×${previewAsset.height}px`
                  : "Auto"}
              </div>
              <div>
                <span className="font-semibold text-zinc-500">Size:</span>{" "}
                {formatBytes(previewAsset.bytes)}
              </div>
              <div>
                <span className="font-semibold text-zinc-500">Category:</span>{" "}
                {CATEGORY_LABELS[previewAsset.category] || previewAsset.category}
              </div>
            </div>

            {(previewAsset.usedIn?.length ?? 0) > 0 && (
              <div className="mt-3 rounded-xl bg-emerald-50 p-3 text-xs text-emerald-900">
                <strong>Currently used in:</strong> {previewAsset.usedIn?.join(", ")}
              </div>
            )}

            <div className="mt-5 flex flex-wrap items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => handleCopyUrl(previewAsset)}
                className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-300 px-4 text-xs font-semibold text-zinc-800 hover:border-[#8B5CF6]"
              >
                <Copy className="h-3.5 w-3.5" />
                {copiedId === previewAsset._id ? "Copied URL" : "Copy URL"}
              </button>
              {!onSelectMode && (
                <button
                  type="button"
                  disabled={replacingId === previewAsset._id}
                  onClick={() => triggerReplaceFilePick(previewAsset)}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full border border-zinc-300 px-4 text-xs font-semibold text-zinc-800 hover:border-[#8B5CF6]"
                >
                  <Replace className="h-3.5 w-3.5" />
                  Replace Image
                </button>
              )}
              {onSelectMode && onSelectAsset && (
                <button
                  type="button"
                  onClick={() => {
                    onSelectAsset(previewAsset);
                    setPreviewAsset(null);
                  }}
                  className="inline-flex h-9 items-center gap-1.5 rounded-full bg-[#8B5CF6] px-5 text-xs font-semibold text-white hover:bg-[#7C3AED]"
                >
                  Use This Image
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Image Editor Modal */}
      <ImageEditorModal
        open={Boolean(editingAsset)}
        initialUrl={editingAsset?.originalUrl || editingAsset?.url || ""}
        initialPublicId={editingAsset?.originalPublicId || editingAsset?.publicId}
        initialTransform={editingAsset?.transformSettings}
        folder={editingAsset?.category || "general"}
        category={editingAsset?.category || "general"}
        title={`Edit Image: ${editingAsset?.title || ""}`}
        onClose={() => setEditingAsset(null)}
        onApply={async ({ url, publicId, transformSettings }) => {
          if (!editingAsset) return;
          const res = await fetch(`/api/media/${editingAsset._id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              url,
              ...(publicId ? { publicId } : {}),
              transformSettings,
            }),
          });
          if (res.ok) {
            setFeedback({ type: "success", text: "Image crop and settings saved." });
            await loadAssets(false);
          }
        }}
      />

      {/* Safe Deletion Usage-Check Confirmation Dialog */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-[115] flex items-center justify-center bg-black/70 p-4"
          onClick={() => setDeleteConfirm(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-red-100 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#111111]">
                  Delete &ldquo;{deleteConfirm.asset.title}&rdquo;?
                </h3>
                {deleteConfirm.usedIn.length > 0 ? (
                  <div className="mt-2 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900">
                    <p className="font-bold">Warning: This asset is currently in use!</p>
                    <ul className="mt-1 list-disc pl-4">
                      {deleteConfirm.usedIn.map((u) => (
                        <li key={u}>{u}</li>
                      ))}
                    </ul>
                    <p className="mt-1.5">
                      Deleting it may cause broken images unless you replace those references.
                    </p>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-zinc-600">
                    This asset is not currently referenced anywhere in your portfolio.
                  </p>
                )}
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteConfirm(null)}
                className="min-h-10 rounded-full border border-zinc-300 px-4 text-xs font-semibold text-[#111111]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={deleting}
                onClick={() =>
                  handleDelete(deleteConfirm.asset, deleteConfirm.usedIn.length > 0)
                }
                className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-red-600 px-5 text-xs font-semibold text-white hover:bg-red-700 disabled:opacity-60"
              >
                {deleting ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                {deleteConfirm.usedIn.length > 0 ? "Delete Anyway" : "Delete Asset"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function MediaPickerModal({
  open,
  onClose,
  onSelect,
}: {
  open: boolean;
  onClose: () => void;
  onSelect: (asset: MediaAssetDTO) => void;
}) {
  if (!open || typeof document === "undefined") return null;
  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 px-4 py-6 backdrop-blur-sm sm:px-8 sm:py-10"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="flex h-[84vh] max-h-[780px] w-full max-w-5xl flex-col overflow-hidden rounded-3xl bg-[#F8F8FA] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-zinc-200 bg-white px-6 py-4">
          <span className="inline-flex items-center gap-2 text-sm font-bold text-[#111111]">
            <ImageIcon className="h-4 w-4 text-[#8B5CF6]" />
            Select Image from Media Library
          </span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close media picker"
            className="rounded-full border border-zinc-200 p-1.5 text-zinc-500 hover:bg-zinc-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-6">
          <MediaLibraryManager
            onSelectMode
            onSelectAsset={(asset) => {
              onSelect(asset);
              onClose();
            }}
          />
        </div>
      </div>
    </div>,
    document.body
  );
}
