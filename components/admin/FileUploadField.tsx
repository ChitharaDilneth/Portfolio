"use client";

import { Loader2, Upload } from "lucide-react";
import { useState } from "react";

interface FileUploadFieldProps {
  label: string;
  folder: "profile" | "projects" | "certificates" | "cv" | "icons" | "branding";
  value: string;
  accept: string;
  onUploaded: (result: {
    url: string;
    publicId: string;
    fileType: "image" | "pdf";
  }) => void;
  onChangeUrl: (url: string) => void;
}

export function FileUploadField({
  label,
  folder,
  value,
  accept,
  onUploaded,
  onChangeUrl,
}: FileUploadFieldProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", folder);

      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setError(json.error || "Upload failed");
        return;
      }

      onUploaded({
        url: json.data.url,
        publicId: json.data.publicId,
        fileType: json.data.fileType,
      });
    } catch {
      setError("Network error during upload.");
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="mb-1.5 block text-xs font-bold uppercase tracking-wider text-zinc-700">
        {label}
      </label>
      <div className="flex flex-col gap-2 sm:flex-row">
        <input
          type="text"
          value={value}
          onChange={(e) => onChangeUrl(e.target.value)}
          placeholder="https://... or upload file"
          className="h-11 flex-1 rounded-xl border border-zinc-300 bg-white px-3.5 text-sm text-[#111111] outline-none focus:border-[#8B5CF6]"
        />
        <label className="inline-flex h-11 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[#111111] px-4 text-xs font-semibold text-white transition-colors hover:bg-[#8B5CF6]">
          {uploading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4" />
              Upload File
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
      </div>
      {error && <p className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}
