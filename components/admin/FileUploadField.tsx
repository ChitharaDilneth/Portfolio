"use client";

import { AlertCircle, CheckCircle2, Crop, Images, Loader2, Upload } from "lucide-react";
import { useState } from "react";
import { ImageEditorModal } from "@/components/admin/ImageEditorModal";
import { MediaPickerModal } from "@/components/admin/MediaLibraryManager";
import { uploadMediaWithProgress } from "@/lib/cloudinary-client";
import { folderToMediaCategory, type UploadFolder } from "@/lib/cloudinary-url";
import type { ImageTransformSettings, MediaCategory } from "@/types/portfolio";

interface FileUploadFieldProps {
  label: string;
  folder: UploadFolder;
  value: string;
  accept: string;
  transformValue?: ImageTransformSettings;
  onTransformChange?: (transform: ImageTransformSettings) => void;
  onUploaded: (result: {
    url: string;
    publicId: string;
    fileType: "image" | "pdf";
    transformSettings?: ImageTransformSettings;
  }) => void;
  onChangeUrl: (url: string) => void;
  stackedActions?: boolean;
}

export function FileUploadField({
  label,
  folder,
  value,
  accept,
  transformValue,
  onTransformChange,
  onUploaded,
  onChangeUrl,
  stackedActions = false,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);

  const isPdfOnly = accept === "application/pdf";
  const mappedCategory: MediaCategory = folderToMediaCategory(folder);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setSuccessMsg(null);
    setUploading(true);
    setProgress(2);

    try {
      const result = await uploadMediaWithProgress({
        file,
        folder,
        category: mappedCategory,
        onProgress: (pct) => setProgress(pct),
      });

      onUploaded({
        url: result.url,
        publicId: result.publicId,
        fileType: result.fileType,
      });

      setSuccessMsg(
        result.deduplicated
          ? `Reused existing file from ${result.folder} (duplicate upload avoided).`
          : result.storage === "cloudinary"
            ? `Uploaded to Cloudinary (${result.folder}).`
            : "File uploaded successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Network error during upload."
      );
    } finally {
      setUploading(false);
      setProgress(0);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
        {label}
      </label>
      <div className={stackedActions ? "space-y-2.5" : "flex flex-col gap-2 sm:flex-row"}>
        <input
          type="text"
          value={value}
          onChange={(e) => onChangeUrl(e.target.value)}
          placeholder="https://... or upload / select file"
          className={`h-10 rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#8B5CF6] ${
            stackedActions ? "w-full" : "flex-1 sm:h-11"
          }`}
        />
        <div
          className={
            stackedActions
              ? "grid grid-cols-3 gap-2"
              : "flex flex-wrap gap-2"
          }
        >
          <label
            className={`inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-xl bg-[#111111] px-3 text-xs font-semibold text-white transition-colors hover:bg-[#8B5CF6] ${
              stackedActions ? "h-10" : "h-11 px-4"
            }`}
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>{progress > 0 ? `${progress}%` : "Uploading..."}</span>
              </>
            ) : (
              <>
                <Upload className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">Upload File</span>
              </>
            )}
            <input
              type="file"
              accept={accept}
              onChange={handleFileChange}
              disabled={uploading}
              className="hidden"
            />
          </label>

          {!isPdfOnly && (
            <>
              <button
                type="button"
                onClick={() => setLibraryOpen(true)}
                title="Choose existing image from Media Library"
                className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3 text-xs font-semibold text-[#111111] hover:border-[#8B5CF6] ${
                  stackedActions ? "h-10" : "h-11 px-3.5"
                }`}
              >
                <Images className="h-3.5 w-3.5 shrink-0 text-[#8B5CF6]" />
                <span className="truncate">Library</span>
              </button>

              {value && !value.endsWith(".pdf") && (
                <button
                  type="button"
                  onClick={() => setEditorOpen(true)}
                  title="Crop, rotate, zoom, and adjust focal point"
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/10 px-3 text-xs font-semibold text-[#6D28D9] hover:bg-[#8B5CF6] hover:text-white ${
                    stackedActions ? "h-10" : "h-11 px-3.5"
                  }`}
                >
                  <Crop className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">Edit Image</span>
                </button>
              )}
            </>
          )}
        </div>
      </div>

      {uploading && (
        <div className="mt-2 space-y-1">
          <div className="flex items-center justify-between text-[11px] font-medium text-zinc-600">
            <span>Uploading via signed Cloudinary pipeline...</span>
            <span className="font-mono">{progress}%</span>
          </div>
          <div className="h-1.5 w-full overflow-hidden rounded-full bg-zinc-200">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#6D28D9] to-[#8B5CF6] transition-all duration-150"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {successMsg && !uploading && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-emerald-700">
          <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
          <span>{successMsg}</span>
        </p>
      )}

      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-medium text-red-600">
          <AlertCircle className="h-3.5 w-3.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {!isPdfOnly && (
        <>
          <ImageEditorModal
            open={editorOpen}
            initialUrl={value}
            initialTransform={transformValue}
            folder={folder === "cv" ? "general" : folder}
            category={mappedCategory}
            title={`Edit ${label}`}
            onClose={() => setEditorOpen(false)}
            onApply={({ url, publicId, transformSettings }) => {
              onChangeUrl(url);
              onUploaded({
                url,
                publicId: publicId || "",
                fileType: "image",
                transformSettings,
              });
              onTransformChange?.(transformSettings);
            }}
          />

          <MediaPickerModal
            open={libraryOpen}
            onClose={() => setLibraryOpen(false)}
            onSelect={(asset) => {
              onChangeUrl(asset.url);
              onUploaded({
                url: asset.url,
                publicId: asset.publicId,
                fileType: asset.fileType,
                transformSettings: asset.transformSettings,
              });
              if (asset.transformSettings) {
                onTransformChange?.(asset.transformSettings);
              }
            }}
          />
        </>
      )}
    </div>
  );
}
