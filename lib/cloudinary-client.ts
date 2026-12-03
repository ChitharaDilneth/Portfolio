"use client";

import {
  folderToMediaCategory,
  resolveCloudinaryFolder,
  validateClientFile,
} from "@/lib/cloudinary-url";
import type {
  CloudinaryFolder,
  ImageTransformSettings,
  MediaAssetDTO,
  MediaCategory,
} from "@/types/portfolio";

export interface ClientUploadOptions {
  file: File;
  folder: string;
  category?: MediaCategory;
  title?: string;
  altText?: string;
  originalUrl?: string;
  originalPublicId?: string;
  transformSettings?: ImageTransformSettings;
  saveToLibrary?: boolean;
  replaceAssetId?: string;
  skipDedupe?: boolean;
  onProgress?: (percent: number) => void;
}

export interface ClientUploadResult {
  url: string;
  publicId: string;
  folder: CloudinaryFolder;
  fileType: "image" | "pdf";
  resourceType: "image" | "raw";
  format: string;
  mimeType: string;
  bytes: number;
  width?: number;
  height?: number;
  storage: "cloudinary" | "local";
  deduplicated?: boolean;
  asset?: MediaAssetDTO | null;
}

async function computeFileSha256(file: File): Promise<string | undefined> {
  try {
    if (typeof window === "undefined" || !window.crypto?.subtle) {
      return undefined;
    }
    const buffer = await file.arrayBuffer();
    const hashBuffer = await window.crypto.subtle.digest("SHA-256", buffer);
    const bytes = Array.from(new Uint8Array(hashBuffer));
    return bytes.map((b) => b.toString(16).padStart(2, "0")).join("");
  } catch {
    return undefined;
  }
}

function uploadWithXhr<T>(
  url: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
  rangeStart = 5,
  rangeEnd = 90
): Promise<T> {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", url);

    xhr.upload.onprogress = (event) => {
      if (!onProgress) return;
      if (event.lengthComputable && event.total > 0) {
        const ratio = event.loaded / event.total;
        const pct = Math.round(rangeStart + ratio * (rangeEnd - rangeStart));
        onProgress(Math.min(rangeEnd, Math.max(rangeStart, pct)));
      }
    };

    xhr.onload = () => {
      try {
        const parsed = JSON.parse(xhr.responseText || "{}");
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve(parsed as T);
        } else {
          const msg =
            parsed?.error?.message ||
            parsed?.error ||
            `Upload failed (${xhr.status})`;
          reject(new Error(msg));
        }
      } catch {
        reject(new Error(`Upload failed with status ${xhr.status}`));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.onabort = () => reject(new Error("Upload was cancelled."));
    xhr.send(formData);
  });
}

/**
 * Performs a signed direct-to-Cloudinary upload with progress reporting,
 * SHA-256 deduplication, and MongoDB MediaAsset persistence.
 * Falls back cleanly to `/api/upload` in unconfigured local dev environments.
 */
export async function uploadMediaWithProgress(
  options: ClientUploadOptions
): Promise<ClientUploadResult> {
  const {
    file,
    folder,
    category,
    title,
    altText,
    originalUrl,
    originalPublicId,
    transformSettings,
    saveToLibrary = true,
    replaceAssetId,
    skipDedupe = false,
    onProgress,
  } = options;

  const check = validateClientFile(file, folder);
  if (!check.valid) {
    throw new Error(check.error);
  }

  onProgress?.(4);
  const cloudinaryFolder = resolveCloudinaryFolder(folder);
  const resolvedCategory = category || folderToMediaCategory(folder);
  const fileHash = await computeFileSha256(file);

  const signRes = await fetch("/api/cloudinary/sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      folder,
      mimeType: file.type,
      fileSize: file.size,
      fileHash,
      replaceAssetId,
      skipDedupe: skipDedupe || Boolean(replaceAssetId) || Boolean(transformSettings),
    }),
  });

  const signJson = await signRes.json();
  if (!signRes.ok || !signJson.success) {
    throw new Error(signJson.error || "Failed to initialize signed upload.");
  }

  const signData = signJson.data as
    | {
        mode: "reuse";
        asset: MediaAssetDTO;
      }
    | {
        mode: "cloudinary";
        cloudName: string;
        apiKey: string;
        timestamp: number;
        signature: string;
        folder: CloudinaryFolder;
        resourceType: "image" | "raw";
      }
    | {
        mode: "server-fallback";
      };

  // Avoid unnecessary duplicate uploads when identical file already exists
  if (signData.mode === "reuse") {
    onProgress?.(100);
    const existing = signData.asset;
    return {
      url: existing.url,
      publicId: existing.publicId,
      folder: (existing.folder as CloudinaryFolder) || cloudinaryFolder,
      fileType: existing.fileType,
      resourceType: existing.resourceType || (existing.fileType === "pdf" ? "raw" : "image"),
      format: existing.format || "",
      mimeType: existing.mimeType || file.type,
      bytes: existing.bytes,
      width: existing.width,
      height: existing.height,
      storage: existing.storage,
      deduplicated: true,
      asset: existing,
    };
  }

  const cleanTitle =
    (title || file.name.replace(/\.[^/.]+$/, "") || "Uploaded Asset").slice(0, 160);

  if (signData.mode === "cloudinary") {
    const cloudForm = new FormData();
    cloudForm.append("file", file);
    cloudForm.append("api_key", signData.apiKey);
    cloudForm.append("timestamp", String(signData.timestamp));
    cloudForm.append("signature", signData.signature);
    cloudForm.append("folder", signData.folder);

    const cloudUrl = `https://api.cloudinary.com/v1_1/${signData.cloudName}/${signData.resourceType}/upload`;
    const cloudResp = await uploadWithXhr<{
      secure_url: string;
      public_id: string;
      bytes: number;
      width?: number;
      height?: number;
      format?: string;
      resource_type?: string;
      asset_id?: string;
      etag?: string;
    }>(cloudUrl, cloudForm, onProgress, 10, 88);

    const fileType: "image" | "pdf" = check.isPdf ? "pdf" : "image";
    const metadata: Record<string, unknown> = {
      originalFilename: file.name,
      assetId: cloudResp.asset_id,
      etag: cloudResp.etag,
    };

    onProgress?.(92);

    if (replaceAssetId) {
      const repRes = await fetch(`/api/media/${replaceAssetId}/replace`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          url: cloudResp.secure_url,
          publicId: cloudResp.public_id,
          folder: signData.folder,
          fileType,
          resourceType: signData.resourceType,
          format: cloudResp.format || "",
          mimeType: file.type,
          fileHash: fileHash || "",
          bytes: cloudResp.bytes ?? file.size,
          width: cloudResp.width,
          height: cloudResp.height,
          storage: "cloudinary",
          metadata,
        }),
      });
      const repJson = await repRes.json();
      if (!repRes.ok || !repJson.success) {
        throw new Error(repJson.error || "Failed to save replaced asset in database.");
      }
      onProgress?.(100);
      return {
        url: cloudResp.secure_url,
        publicId: cloudResp.public_id,
        folder: signData.folder,
        fileType,
        resourceType: signData.resourceType,
        format: cloudResp.format || "",
        mimeType: file.type,
        bytes: cloudResp.bytes ?? file.size,
        width: cloudResp.width,
        height: cloudResp.height,
        storage: "cloudinary",
        asset: repJson.data?.asset ?? repJson.data,
      };
    }

    let savedAsset: MediaAssetDTO | null = null;
    if (saveToLibrary) {
      const dbRes = await fetch("/api/media", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: cleanTitle,
          altText: altText?.slice(0, 240) || "",
          url: cloudResp.secure_url,
          publicId: cloudResp.public_id,
          originalUrl: originalUrl || cloudResp.secure_url,
          originalPublicId: originalPublicId || cloudResp.public_id,
          folder: signData.folder,
          category: resolvedCategory,
          fileType,
          resourceType: signData.resourceType,
          format: cloudResp.format || "",
          mimeType: file.type,
          fileHash: fileHash || "",
          bytes: cloudResp.bytes ?? file.size,
          width: cloudResp.width,
          height: cloudResp.height,
          storage: "cloudinary",
          transformSettings,
          metadata,
        }),
      });
      const dbJson = await dbRes.json();
      if (!dbRes.ok || !dbJson.success) {
        throw new Error(dbJson.error || "Failed to store media metadata in MongoDB.");
      }
      savedAsset = dbJson.data as MediaAssetDTO;
    }

    onProgress?.(100);
    return {
      url: cloudResp.secure_url,
      publicId: cloudResp.public_id,
      folder: signData.folder,
      fileType,
      resourceType: signData.resourceType,
      format: cloudResp.format || "",
      mimeType: file.type,
      bytes: cloudResp.bytes ?? file.size,
      width: cloudResp.width,
      height: cloudResp.height,
      storage: "cloudinary",
      asset: savedAsset,
    };
  }

  // Fallback for local dev / unconfigured environment
  const fallbackForm = new FormData();
  fallbackForm.append("file", file);
  fallbackForm.append("folder", folder);
  fallbackForm.append("category", resolvedCategory);
  fallbackForm.append("title", cleanTitle);
  if (altText) fallbackForm.append("altText", altText);
  if (originalUrl) fallbackForm.append("originalUrl", originalUrl);
  if (originalPublicId) fallbackForm.append("originalPublicId", originalPublicId);
  if (transformSettings) {
    fallbackForm.append("transformSettings", JSON.stringify(transformSettings));
  }
  fallbackForm.append("saveToLibrary", String(saveToLibrary));

  const targetEndpoint = replaceAssetId
    ? `/api/media/${replaceAssetId}/replace`
    : "/api/upload";

  const fbResp = await uploadWithXhr<{
    success: boolean;
    data: ClientUploadResult;
    error?: string;
  }>(targetEndpoint, fallbackForm, onProgress, 10, 95);

  if (!fbResp.success) {
    throw new Error(fbResp.error || "Upload failed.");
  }

  onProgress?.(100);
  return fbResp.data;
}
