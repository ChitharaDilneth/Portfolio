import { v2 as cloudinary } from "cloudinary";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import {
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_IMAGE_TYPES,
  folderToMediaCategory,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  resolveCloudinaryFolder,
  type UploadFolder,
} from "@/lib/cloudinary-url";
import type { CloudinaryFolder, ImageTransformSettings } from "@/types/portfolio";

export {
  ALLOWED_DOCUMENT_TYPES,
  ALLOWED_IMAGE_TYPES,
  folderToMediaCategory,
  MAX_IMAGE_BYTES,
  MAX_PDF_BYTES,
  resolveCloudinaryFolder,
  type UploadFolder,
};

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME?.trim() &&
      process.env.CLOUDINARY_API_KEY?.trim() &&
      process.env.CLOUDINARY_API_SECRET?.trim()
  );
}

export function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME?.trim(),
    api_key: process.env.CLOUDINARY_API_KEY?.trim(),
    api_secret: process.env.CLOUDINARY_API_SECRET?.trim(),
    secure: true,
  });
}

export function validateUploadInputs(
  mimeType: string,
  fileSize: number,
  folder: string
): { isPdf: boolean; cloudinaryFolder: CloudinaryFolder } {
  const isImage = ALLOWED_IMAGE_TYPES.has(mimeType);
  const isPdf = ALLOWED_DOCUMENT_TYPES.has(mimeType);

  if (!isImage && !isPdf) {
    throw new Error(
      "Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, ICO, and PDF."
    );
  }

  const normalized = folder.trim().toLowerCase();
  const allowsPdf =
    normalized === "certificates" ||
    normalized === "portfolio/certificates" ||
    normalized === "cv";

  if (isPdf && !allowsPdf) {
    throw new Error(
      "Only approved image formats (JPEG, PNG, WebP, AVIF, ICO) are allowed for this field."
    );
  }

  const maxSize = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (fileSize <= 0 || fileSize > maxSize) {
    throw new Error(
      `File size exceeds limit (${isPdf ? "10 MB" : "5 MB"} maximum).`
    );
  }

  return {
    isPdf,
    cloudinaryFolder: resolveCloudinaryFolder(folder),
  };
}

export interface SignedUploadPayload {
  cloudName: string;
  apiKey: string;
  timestamp: number;
  signature: string;
  folder: CloudinaryFolder;
  resourceType: "image" | "raw";
}

/**
 * Generates a server-side Cloudinary upload signature using CLOUDINARY_API_SECRET.
 * Never returns or exposes the API secret to the client.
 */
export function createSignedUploadParams(options: {
  folder: CloudinaryFolder;
  resourceType: "image" | "raw";
}): SignedUploadPayload {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  configureCloudinary();
  const timestamp = Math.floor(Date.now() / 1000);
  const paramsToSign: Record<string, string | number> = {
    folder: options.folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(
    paramsToSign,
    process.env.CLOUDINARY_API_SECRET!
  );

  return {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME!.trim(),
    apiKey: process.env.CLOUDINARY_API_KEY!.trim(),
    timestamp,
    signature,
    folder: options.folder,
    resourceType: options.resourceType,
  };
}

export function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
  if (buffer.length < 4) return false;

  if (mimeType === "image/jpeg") {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }
  if (mimeType === "image/png") {
    return (
      buffer[0] === 0x89 &&
      buffer[1] === 0x50 &&
      buffer[2] === 0x4e &&
      buffer[3] === 0x47
    );
  }
  if (mimeType === "image/webp") {
    return (
      buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
      buffer.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mimeType === "image/avif") {
    return buffer.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (
    mimeType === "image/x-icon" ||
    mimeType === "image/vnd.microsoft.icon"
  ) {
    return (
      buffer[0] === 0x00 &&
      buffer[1] === 0x00 &&
      buffer[2] === 0x01 &&
      buffer[3] === 0x00
    );
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  return false;
}

/** Lightweight PNG/JPEG/WEBP dimension parser requiring no extra dependencies. */
export function readImageDimensions(
  buffer: Buffer,
  mimeType: string
): { width?: number; height?: number } {
  try {
    if (mimeType === "image/png" && buffer.length >= 24) {
      return {
        width: buffer.readUInt32BE(16),
        height: buffer.readUInt32BE(20),
      };
    }

    if (mimeType === "image/jpeg" && buffer.length > 4) {
      let offset = 2;
      while (offset + 9 < buffer.length) {
        if (buffer[offset] !== 0xff) break;
        const marker = buffer[offset + 1];
        const length = buffer.readUInt16BE(offset + 2);
        if (
          marker >= 0xc0 &&
          marker <= 0xcf &&
          marker !== 0xc4 &&
          marker !== 0xc8 &&
          marker !== 0xcc
        ) {
          return {
            height: buffer.readUInt16BE(offset + 5),
            width: buffer.readUInt16BE(offset + 7),
          };
        }
        offset += 2 + length;
      }
    }

    if (mimeType === "image/webp" && buffer.length >= 30) {
      const chunk = buffer.subarray(12, 16).toString("ascii");
      if (chunk === "VP8 " && buffer.length >= 30) {
        const w = buffer.readUInt16LE(26) & 0x3fff;
        const h = buffer.readUInt16LE(28) & 0x3fff;
        return { width: w, height: h };
      }
      if (chunk === "VP8L" && buffer.length >= 25) {
        const b0 = buffer[21];
        const b1 = buffer[22];
        const b2 = buffer[23];
        const b3 = buffer[24];
        const w = 1 + (((b1 & 0x3f) << 8) | b0);
        const h = 1 + (((b3 & 0xf) << 10) | (b2 << 2) | ((b1 & 0xc0) >> 6));
        return { width: w, height: h };
      }
    }
  } catch {
    // Ignore malformed metadata gracefully
  }
  return {};
}

/**
 * Generates a lossless Cloudinary transformation URL from an original upload URL
 * when crop / rotate / flip transforms are saved, preserving the original asset.
 */
export function buildCloudinaryTransformedUrl(
  originalUrl: string,
  transform?: ImageTransformSettings
): string {
  if (!originalUrl.includes("res.cloudinary.com") || !originalUrl.includes("/upload/")) {
    return originalUrl;
  }
  if (!transform) return originalUrl;

  const ops: string[] = [];
  if (transform.rotation && transform.rotation !== 0) {
    ops.push(`a_${Math.round(transform.rotation)}`);
  }
  if (transform.flipX) ops.push("a_hflip");
  if (transform.flipY) ops.push("a_vflip");

  const hasCrop =
    transform.cropWidth !== undefined &&
    transform.cropHeight !== undefined &&
    (transform.cropX !== 0 ||
      transform.cropY !== 0 ||
      transform.cropWidth < 99.5 ||
      transform.cropHeight < 99.5);

  if (hasCrop && transform.cropWidth && transform.cropHeight) {
    const w = Math.max(0.01, Math.min(1, transform.cropWidth / 100)).toFixed(3);
    const h = Math.max(0.01, Math.min(1, transform.cropHeight / 100)).toFixed(3);
    const x = Math.max(0, Math.min(0.99, (transform.cropX || 0) / 100)).toFixed(3);
    const y = Math.max(0, Math.min(0.99, (transform.cropY || 0) / 100)).toFixed(3);
    ops.push(`c_crop,g_north_west,w_${w},h_${h},x_${x},y_${y}`);
  }

  if (ops.length === 0) return originalUrl;

  ops.push("q_auto,f_auto");
  const [prefix, suffix] = originalUrl.split("/upload/");
  // Strip any previous transformation segment before version v123... if present
  const cleanSuffix = suffix.replace(/^([^/]*,[^/]*\/)+/, "");
  return `${prefix}/upload/${ops.join("/")}/${cleanSuffix}`;
}

export interface UploadResult {
  url: string;
  publicId: string;
  folder: CloudinaryFolder;
  fileType: "image" | "pdf";
  resourceType: "image" | "raw";
  format: string;
  mimeType: string;
  fileHash: string;
  bytes: number;
  width?: number;
  height?: number;
  storage: "cloudinary" | "local";
  metadata?: Record<string, unknown>;
}

export async function validateAndUploadFile(
  file: File,
  folder: UploadFolder,
  options?: { replacePublicId?: string }
): Promise<UploadResult> {
  const mimeType = file.type;
  const { isPdf, cloudinaryFolder } = validateUploadInputs(
    mimeType,
    file.size,
    folder
  );

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidMagicBytes(buffer, mimeType)) {
    throw new Error("File content does not match its declared file type.");
  }

  const fileHash = crypto.createHash("sha256").update(buffer).digest("hex");
  const dims = isImageDimensionsEligible(isPdf)
    ? readImageDimensions(buffer, mimeType)
    : {};
  const extFormat = mimeType.split("/")[1]?.replace("x-icon", "ico").replace("vnd.microsoft.icon", "ico") || "";

  if (isCloudinaryConfigured()) {
    configureCloudinary();

    const uploadOptions: Record<string, unknown> = {
      folder: cloudinaryFolder,
      resource_type: isPdf ? "raw" : "image",
      use_filename: false,
      unique_filename: true,
    };

    if (
      options?.replacePublicId &&
      !options.replacePublicId.startsWith("local/") &&
      !options.replacePublicId.startsWith("external/")
    ) {
      uploadOptions.public_id = options.replacePublicId;
      uploadOptions.overwrite = true;
      uploadOptions.invalidate = true;
      uploadOptions.unique_filename = false;
    }

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
      bytes: number;
      width?: number;
      height?: number;
      format?: string;
      resource_type?: string;
      asset_id?: string;
      etag?: string;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        uploadOptions,
        (err, res) => {
          if (err || !res) {
            reject(err || new Error("Cloudinary upload failed"));
            return;
          }
          resolve(res);
        }
      );
      uploadStream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      folder: cloudinaryFolder,
      fileType: isPdf ? "pdf" : "image",
      resourceType: isPdf ? "raw" : "image",
      format: result.format || extFormat,
      mimeType,
      fileHash,
      bytes: result.bytes,
      width: result.width ?? dims.width,
      height: result.height ?? dims.height,
      storage: "cloudinary",
      metadata: {
        originalFilename: file.name,
        assetId: result.asset_id,
        etag: result.etag,
      },
    };
  }

  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "Cloud file storage (Cloudinary) is not configured in production. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  const extMap: Record<string, string> = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
    "image/avif": ".avif",
    "image/x-icon": ".ico",
    "image/vnd.microsoft.icon": ".ico",
    "application/pdf": ".pdf",
  };
  const localFolder = cloudinaryFolder.replace(/^portfolio\//, "");
  const ext = extMap[mimeType] || "";
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", localFolder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, safeName), buffer);

  return {
    url: `/uploads/${localFolder}/${safeName}`,
    publicId: `local/${localFolder}/${safeName}`,
    folder: cloudinaryFolder,
    fileType: isPdf ? "pdf" : "image",
    resourceType: isPdf ? "raw" : "image",
    format: ext.replace(".", "") || extFormat,
    mimeType,
    fileHash,
    bytes: buffer.length,
    width: dims.width,
    height: dims.height,
    storage: "local",
    metadata: {
      originalFilename: file.name,
    },
  };
}

function isImageDimensionsEligible(isPdf: boolean): boolean {
  return !isPdf;
}

export async function deleteStoredAssetFile(
  publicId: string,
  storage: "cloudinary" | "local",
  fileType: "image" | "pdf"
): Promise<void> {
  if (!publicId || publicId.startsWith("external/")) return;

  if (storage === "cloudinary" && isCloudinaryConfigured()) {
    configureCloudinary();
    try {
      await cloudinary.uploader.destroy(publicId, {
        resource_type: fileType === "pdf" ? "raw" : "image",
        invalidate: true,
      });
    } catch (err) {
      // Do not fail asset deletion if the remote asset was already deleted on Cloudinary
      console.warn("[Cloudinary Delete Warning]", err);
    }
    return;
  }

  if (storage === "local" && publicId.startsWith("local/")) {
    const rel = publicId.replace(/^local\//, "");
    const safePath = path.normalize(rel).replace(/^(\.\.[/\\])+/, "");
    const fullPath = path.join(process.cwd(), "public", "uploads", safePath);
    try {
      await fs.unlink(fullPath);
    } catch {
      // File may already be missing on disk
    }
  }
}

export interface RemoteCloudinaryResource {
  publicId: string;
  url: string;
  folder: CloudinaryFolder;
  fileType: "image" | "pdf";
  resourceType: "image" | "raw";
  format: string;
  bytes: number;
  width?: number;
  height?: number;
  createdAt?: string;
}

/**
 * Lists existing uploaded assets directly from the configured Cloudinary account
 * (images and raw PDFs) so pre-existing Cloudinary media can be synced into the
 * Admin Media Library and reused across portfolio sections.
 */
export async function listCloudinaryResources(
  maxPerType = 200
): Promise<RemoteCloudinaryResource[]> {
  if (!isCloudinaryConfigured()) {
    return [];
  }

  configureCloudinary();
  const collected: RemoteCloudinaryResource[] = [];

  for (const resourceType of ["image", "raw"] as const) {
    let nextCursor: string | undefined;
    let fetched = 0;

    do {
      const response = (await cloudinary.api.resources({
        type: "upload",
        resource_type: resourceType,
        max_results: Math.min(100, maxPerType - fetched),
        ...(nextCursor ? { next_cursor: nextCursor } : {}),
      })) as {
        resources?: Array<{
          public_id: string;
          secure_url: string;
          asset_folder?: string;
          folder?: string;
          format?: string;
          bytes?: number;
          width?: number;
          height?: number;
          created_at?: string;
        }>;
        next_cursor?: string;
      };

      const batch = response.resources ?? [];
      for (const r of batch) {
        const format = (r.format || "").toLowerCase();
        const isPdf = resourceType === "raw" || format === "pdf";
        if (resourceType === "raw" && !isPdf && !r.secure_url.toLowerCase().endsWith(".pdf")) {
          continue;
        }
        const rawFolder =
          r.asset_folder ||
          r.folder ||
          (r.public_id.includes("/") ? r.public_id.split("/").slice(0, -1).join("/") : "");
        collected.push({
          publicId: r.public_id,
          url: r.secure_url,
          folder: resolveCloudinaryFolder(rawFolder),
          fileType: isPdf ? "pdf" : "image",
          resourceType,
          format,
          bytes: r.bytes ?? 0,
          width: r.width,
          height: r.height,
          createdAt: r.created_at,
        });
      }

      fetched += batch.length;
      nextCursor = response.next_cursor;
    } while (nextCursor && fetched < maxPerType);
  }

  return collected;
}

/**
 * Uploads an already-validated local Buffer directly to Cloudinary under the
 * target portfolio folder (used for safe local-to-Cloudinary migration).
 */
export async function uploadBufferToCloudinary(options: {
  buffer: Buffer;
  filename: string;
  mimeType: string;
  folder: CloudinaryFolder;
  isPdf?: boolean;
}): Promise<UploadResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }

  configureCloudinary();
  const isPdf = Boolean(options.isPdf || options.mimeType === "application/pdf");
  const fileHash = crypto.createHash("sha256").update(options.buffer).digest("hex");
  const dims = isPdf ? {} : readImageDimensions(options.buffer, options.mimeType);
  const extFormat =
    options.mimeType
      .split("/")[1]
      ?.replace("x-icon", "ico")
      .replace("vnd.microsoft.icon", "ico") || "";

  const result = await new Promise<{
    secure_url: string;
    public_id: string;
    bytes: number;
    width?: number;
    height?: number;
    format?: string;
    asset_id?: string;
    etag?: string;
  }>((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder: options.folder,
        resource_type: isPdf ? "raw" : "image",
        use_filename: false,
        unique_filename: true,
      },
      (err, res) => {
        if (err || !res) {
          reject(err || new Error("Cloudinary upload failed"));
          return;
        }
        resolve(res);
      }
    );
    uploadStream.end(options.buffer);
  });

  return {
    url: result.secure_url,
    publicId: result.public_id,
    folder: options.folder,
    fileType: isPdf ? "pdf" : "image",
    resourceType: isPdf ? "raw" : "image",
    format: result.format || extFormat,
    mimeType: options.mimeType,
    fileHash,
    bytes: result.bytes,
    width: result.width ?? dims.width,
    height: result.height ?? dims.height,
    storage: "cloudinary",
    metadata: {
      originalFilename: options.filename,
      assetId: result.asset_id,
      etag: result.etag,
      migratedFromLocal: true,
    },
  };
}
