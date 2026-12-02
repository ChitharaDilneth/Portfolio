import { v2 as cloudinary } from "cloudinary";
import crypto from "crypto";
import fs from "fs/promises";
import path from "path";

export const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
]);

export const ALLOWED_DOCUMENT_TYPES = new Set(["application/pdf"]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadFolder =
  | "profile"
  | "projects"
  | "certificates"
  | "cv"
  | "icons"
  | "branding";

export function isCloudinaryConfigured(): boolean {
  return Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );
}

function configureCloudinary() {
  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true,
  });
}

function hasValidMagicBytes(buffer: Buffer, mimeType: string): boolean {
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
    return buffer[0] === 0x00 && buffer[1] === 0x00 && buffer[2] === 0x01 && buffer[3] === 0x00;
  }
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 4).toString("ascii") === "%PDF";
  }
  return false;
}

export interface UploadResult {
  url: string;
  publicId: string;
  fileType: "image" | "pdf";
  bytes: number;
  storage: "cloudinary" | "local";
}

export async function validateAndUploadFile(
  file: File,
  folder: UploadFolder
): Promise<UploadResult> {
  const mimeType = file.type;
  const isImage = ALLOWED_IMAGE_TYPES.has(mimeType);
  const isPdf = ALLOWED_DOCUMENT_TYPES.has(mimeType);

  if (!isImage && !isPdf) {
    throw new Error(
      "Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, and PDF."
    );
  }

  if (folder !== "certificates" && folder !== "cv" && isPdf) {
    throw new Error("Only image files (JPEG, PNG, WebP, AVIF) are allowed for this field.");
  }

  const maxSize = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > maxSize) {
    throw new Error(
      `File size exceeds limit (${isPdf ? "10 MB" : "5 MB"} maximum).`
    );
  }

  const arrayBuffer = await file.arrayBuffer();
  const buffer = Buffer.from(arrayBuffer);

  if (!hasValidMagicBytes(buffer, mimeType)) {
    throw new Error("File content does not match its declared file type.");
  }

  if (isCloudinaryConfigured()) {
    configureCloudinary();

    const result = await new Promise<{
      secure_url: string;
      public_id: string;
      bytes: number;
    }>((resolve, reject) => {
      const uploadStream = cloudinary.uploader.upload_stream(
        {
          folder: `career-portfolio/${folder}`,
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
      uploadStream.end(buffer);
    });

    return {
      url: result.secure_url,
      publicId: result.public_id,
      fileType: isPdf ? "pdf" : "image",
      bytes: result.bytes,
      storage: "cloudinary",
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
  const ext = extMap[mimeType] || "";
  const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext}`;
  const targetDir = path.join(process.cwd(), "public", "uploads", folder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, safeName), buffer);

  return {
    url: `/uploads/${folder}/${safeName}`,
    publicId: `local/${folder}/${safeName}`,
    fileType: isPdf ? "pdf" : "image",
    bytes: buffer.length,
    storage: "local",
  };
}
