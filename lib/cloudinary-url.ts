import {
  CLOUDINARY_FOLDERS,
  MEDIA_CATEGORIES,
  type CloudinaryFolder,
  type MediaCategory,
} from "@/types/portfolio";

export const ALLOWED_IMAGE_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
] as const;

export const ALLOWED_IMAGE_TYPES = new Set<string>(ALLOWED_IMAGE_MIME_TYPES);
export const ALLOWED_DOCUMENT_TYPES = new Set<string>(["application/pdf"]);

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB
export const MAX_PDF_BYTES = 10 * 1024 * 1024; // 10 MB

export type UploadFolder =
  | "profile"
  | "hero-background"
  | "about"
  | "education"
  | "projects"
  | "certificates"
  | "cv"
  | "icons"
  | "branding"
  | "section-background"
  | "experience"
  | "general"
  | "other"
  | CloudinaryFolder;

export const CLOUDINARY_FOLDER_LABELS: Record<CloudinaryFolder, string> = {
  "portfolio/profile": "Profile & Hero",
  "portfolio/education": "Education",
  "portfolio/certificates": "Certificates",
  "portfolio/projects": "Projects",
  "portfolio/about": "About Me",
  "portfolio/general": "General & Branding",
};

export function isValidCloudinaryFolder(value: string): value is CloudinaryFolder {
  return (CLOUDINARY_FOLDERS as readonly string[]).includes(value);
}

/**
 * Maps any CMS upload folder or legacy category into one of the six organized
 * Cloudinary portfolio folders.
 */
export function resolveCloudinaryFolder(folderOrCategory?: string): CloudinaryFolder {
  const key = (folderOrCategory || "").trim().toLowerCase();
  switch (key) {
    case "profile":
    case "hero-background":
    case "portfolio/profile":
      return "portfolio/profile";
    case "education":
    case "portfolio/education":
      return "portfolio/education";
    case "certificates":
    case "portfolio/certificates":
      return "portfolio/certificates";
    case "projects":
    case "portfolio/projects":
      return "portfolio/projects";
    case "about":
    case "portfolio/about":
      return "portfolio/about";
    default:
      return "portfolio/general";
  }
}

export function folderToMediaCategory(folder: string): MediaCategory {
  const normalized = folder.trim().toLowerCase();
  if (normalized === "cv") return "other";
  if (normalized === "portfolio/profile") return "profile";
  if (normalized === "portfolio/education") return "education";
  if (normalized === "portfolio/certificates") return "certificates";
  if (normalized === "portfolio/projects") return "projects";
  if (normalized === "portfolio/about") return "about";
  if (normalized === "portfolio/general") return "general";
  if ((MEDIA_CATEGORIES as readonly string[]).includes(normalized)) {
    return normalized as MediaCategory;
  }
  return "general";
}

export function isCloudinaryUrl(url?: string | null): boolean {
  if (!url) return false;
  return url.includes("res.cloudinary.com") && url.includes("/upload/");
}

export function isCloudinaryImageUrl(url?: string | null): boolean {
  if (!isCloudinaryUrl(url)) return false;
  return !url!.includes("/raw/upload/");
}

export interface CloudinaryOptimizeOptions {
  width?: number;
  height?: number;
  crop?: "fill" | "fit" | "limit" | "scale" | "thumb" | "lfill";
  gravity?: string;
  quality?: "auto" | "auto:best" | "auto:good" | "auto:eco" | number;
  format?: "auto" | "webp" | "avif" | "jpg" | "png";
  dpr?: "auto" | number;
}

/**
 * Injects Cloudinary automatic format (`f_auto`), automatic quality (`q_auto`),
 * and optional responsive sizing transformations into Cloudinary image URLs
 * while leaving local `/uploads/...`, `/images/...`, and external URLs untouched.
 */
export function optimizeCloudinaryUrl(
  url: string,
  options: CloudinaryOptimizeOptions = {}
): string {
  if (!url || !isCloudinaryImageUrl(url)) {
    return url;
  }

  const uploadMarker = "/upload/";
  const idx = url.indexOf(uploadMarker);
  if (idx === -1) return url;

  const prefix = url.slice(0, idx + uploadMarker.length);
  const suffix = url.slice(idx + uploadMarker.length);

  const ops: string[] = [];
  if (options.crop) ops.push(`c_${options.crop}`);
  else if (options.width && options.height) ops.push("c_fill");
  else if (options.width || options.height) ops.push("c_limit");

  if (options.gravity) ops.push(`g_${options.gravity}`);
  if (options.width) ops.push(`w_${Math.round(options.width)}`);
  if (options.height) ops.push(`h_${Math.round(options.height)}`);
  if (options.dpr) ops.push(`dpr_${options.dpr}`);

  ops.push(`f_${options.format || "auto"}`);
  ops.push(`q_${options.quality ?? "auto"}`);

  const transformSegment = ops.join(",");

  // Avoid adding duplicate plain f_auto,q_auto if suffix already starts with it
  if (suffix.startsWith(`${transformSegment}/`)) {
    return url;
  }

  // Place chained transformation before version `v123...` or existing path
  const versionMatch = suffix.match(/^(.*?)(v\d+\/.*)$/);
  if (versionMatch) {
    const existingTransforms = versionMatch[1].replace(/\/+$/, "");
    const rest = versionMatch[2];
    if (!existingTransforms) {
      return `${prefix}${transformSegment}/${rest}`;
    }
    if (existingTransforms === transformSegment) {
      return url;
    }
    return `${prefix}${existingTransforms}/${transformSegment}/${rest}`;
  }

  return `${prefix}${transformSegment}/${suffix}`;
}

export function buildCloudinarySrcSet(
  url: string,
  widths: number[] = [320, 640, 960, 1280, 1600]
): string | undefined {
  if (!isCloudinaryImageUrl(url)) return undefined;
  return widths
    .map(
      (w) =>
        `${optimizeCloudinaryUrl(url, {
          width: w,
          crop: "limit",
          format: "auto",
          quality: "auto",
        })} ${w}w`
    )
    .join(", ");
}

export function getCloudinaryThumbnailUrl(
  url: string,
  width = 480,
  height = 300
): string {
  if (!isCloudinaryImageUrl(url)) return url;
  return optimizeCloudinaryUrl(url, {
    width,
    height,
    crop: "fill",
    gravity: "auto",
    format: "auto",
    quality: "auto",
  });
}

export function getCloudinaryPreviewUrl(url: string, maxWidth = 1400): string {
  if (!isCloudinaryImageUrl(url)) return url;
  return optimizeCloudinaryUrl(url, {
    width: maxWidth,
    crop: "limit",
    format: "auto",
    quality: "auto",
  });
}

export function validateClientFile(
  file: File,
  folder: string
): { valid: true; isPdf: boolean } | { valid: false; error: string } {
  const mimeType = file.type;
  const isImage = ALLOWED_IMAGE_TYPES.has(mimeType);
  const isPdf = ALLOWED_DOCUMENT_TYPES.has(mimeType);

  if (!isImage && !isPdf) {
    return {
      valid: false,
      error: "Unsupported file type. Allowed formats: JPEG, PNG, WebP, AVIF, ICO, and PDF.",
    };
  }

  const normalized = folder.trim().toLowerCase();
  const allowsPdf =
    normalized === "certificates" ||
    normalized === "portfolio/certificates" ||
    normalized === "cv";

  if (isPdf && !allowsPdf) {
    return {
      valid: false,
      error: "Only approved image formats (JPEG, PNG, WebP, AVIF) are allowed for this field.",
    };
  }

  const maxBytes = isPdf ? MAX_PDF_BYTES : MAX_IMAGE_BYTES;
  if (file.size <= 0 || file.size > maxBytes) {
    return {
      valid: false,
      error: `File size exceeds the ${isPdf ? "10 MB" : "5 MB"} limit.`,
    };
  }

  return { valid: true, isPdf };
}
