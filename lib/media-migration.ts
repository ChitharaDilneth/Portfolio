import crypto from "crypto";
import fs from "fs/promises";
import path from "path";
import { revalidatePortfolioPaths } from "@/lib/api-helpers";
import {
  isCloudinaryConfigured,
  readImageDimensions,
  uploadBufferToCloudinary,
} from "@/lib/cloudinary";
import {
  folderToMediaCategory,
  resolveCloudinaryFolder,
} from "@/lib/cloudinary-url";
import { replaceMediaReferencesInPortfolio } from "@/lib/media-usage";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { MediaAsset } from "@/models/MediaAsset";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";
import type { CloudinaryFolder, SiteConfigPayload } from "@/types/portfolio";

export interface MigrationReferenceItem {
  model: string;
  label: string;
  url: string;
  targetFolder: CloudinaryFolder;
  fileExistsOnDisk: boolean;
}

export interface MediaAuditReport {
  cloudinaryConfigured: boolean;
  localAssetsCount: number;
  cloudinaryAssetsCount: number;
  brokenReferences: MigrationReferenceItem[];
}

export interface MigrationExecutionResult {
  migratedCount: number;
  reusedCount: number;
  updatedReferencesCount: number;
  skippedMissingFiles: Array<{ url: string; reason: string }>;
  migratedItems: Array<{
    oldUrl: string;
    newUrl: string;
    publicId: string;
    folder: CloudinaryFolder;
    updatedReferences: string[];
  }>;
}

export function extractLocalUploadRelPath(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  if (!trimmed) return null;

  let pathname = trimmed;
  if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\//i.test(trimmed)) {
    try {
      pathname = new URL(trimmed).pathname;
    } catch {
      return null;
    }
  }

  if (!pathname.startsWith("/uploads/")) {
    return null;
  }

  const rel = pathname.slice("/uploads/".length);
  const normalized = path.posix.normalize(rel).replace(/^(\.\.\/)+/, "");
  if (!normalized || normalized.startsWith("..") || path.posix.isAbsolute(normalized)) {
    return null;
  }
  return normalized;
}

export function isLegacyLocalOrLocalhostUrl(url?: string | null): boolean {
  return extractLocalUploadRelPath(url) !== null;
}

function inferMimeTypeFromFilename(filename: string): {
  mimeType: string;
  isPdf: boolean;
} {
  const ext = path.extname(filename).toLowerCase();
  switch (ext) {
    case ".jpg":
    case ".jpeg":
      return { mimeType: "image/jpeg", isPdf: false };
    case ".png":
      return { mimeType: "image/png", isPdf: false };
    case ".webp":
      return { mimeType: "image/webp", isPdf: false };
    case ".avif":
      return { mimeType: "image/avif", isPdf: false };
    case ".ico":
      return { mimeType: "image/x-icon", isPdf: false };
    case ".pdf":
      return { mimeType: "application/pdf", isPdf: true };
    default:
      return { mimeType: "image/png", isPdf: false };
  }
}

async function resolveDiskUploadPath(
  url: string,
  baseDir: string
): Promise<string | null> {
  const rel = extractLocalUploadRelPath(url);
  if (!rel) return null;
  const candidate = path.resolve(baseDir, ...rel.split("/"));
  const resolvedBase = path.resolve(baseDir);
  if (!candidate.startsWith(resolvedBase + path.sep) && candidate !== resolvedBase) {
    return null;
  }
  try {
    const stat = await fs.stat(candidate);
    if (!stat.isFile()) return null;
    return candidate;
  } catch {
    return null;
  }
}

export async function auditMediaReferences(
  uploadsRootDir = path.join(process.cwd(), "public", "uploads")
): Promise<MediaAuditReport> {
  if (!isDatabaseConfigured()) {
    return {
      cloudinaryConfigured: isCloudinaryConfigured(),
      localAssetsCount: 0,
      cloudinaryAssetsCount: 0,
      brokenReferences: [],
    };
  }

  await dbConnect();
  const [
    profile,
    education,
    projects,
    certificates,
    experiences,
    skills,
    settings,
    localAssetsCount,
    cloudinaryAssetsCount,
  ] = await Promise.all([
    Profile.findOne().sort({ updatedAt: -1 }).lean(),
    Education.find().select("degree institution coverImageUrl").lean(),
    Project.find().select("title thumbnailUrl").lean(),
    Certificate.find().select("name fileUrl").lean(),
    Experience.find().select("title organization imageUrl").lean(),
    Skill.find().select("name iconUrl").lean(),
    SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
    MediaAsset.countDocuments({
      $or: [{ storage: "local" }, { url: { $regex: "^/uploads/" } }],
    }),
    MediaAsset.countDocuments({ storage: "cloudinary" }),
  ]);

  const brokenReferences: MigrationReferenceItem[] = [];
  const checkAndPush = async (
    model: string,
    label: string,
    url: string | undefined,
    targetFolder: CloudinaryFolder
  ) => {
    if (!url || !isLegacyLocalOrLocalhostUrl(url)) return;
    const diskPath = await resolveDiskUploadPath(url, uploadsRootDir);
    brokenReferences.push({
      model,
      label,
      url,
      targetFolder,
      fileExistsOnDisk: Boolean(diskPath),
    });
  };

  if (profile) {
    await checkAndPush(
      "Profile",
      "Profile Photograph",
      profile.profileImageUrl,
      "portfolio/profile"
    );
    await checkAndPush("Profile", "Resume / CV", profile.cvUrl, "portfolio/general");
    await checkAndPush(
      "Profile",
      "About Me Section Banner",
      profile.aboutConfig?.aboutImageUrl,
      "portfolio/about"
    );
  }

  for (const edu of education) {
    await checkAndPush(
      "Education",
      edu.degree?.trim() || edu.institution,
      edu.coverImageUrl,
      "portfolio/education"
    );
  }
  for (const proj of projects) {
    await checkAndPush("Project", proj.title, proj.thumbnailUrl, "portfolio/projects");
  }
  for (const cert of certificates) {
    await checkAndPush(
      "Certificate",
      cert.name,
      cert.fileUrl,
      "portfolio/certificates"
    );
  }
  for (const exp of experiences) {
    await checkAndPush(
      "Experience",
      `${exp.title} (${exp.organization})`,
      exp.imageUrl,
      "portfolio/general"
    );
  }
  for (const skill of skills) {
    await checkAndPush("Skill", skill.name, skill.iconUrl, "portfolio/general");
  }

  const checkCfg = async (cfg: SiteConfigPayload | null | undefined, prefix: string) => {
    if (!cfg) return;
    await checkAndPush(
      "SiteSettings",
      `${prefix}Hero Background`,
      cfg.appearance?.heroBackgroundImageUrl,
      "portfolio/profile"
    );
    await checkAndPush(
      "SiteSettings",
      `${prefix}About Banner`,
      cfg.appearance?.aboutImageUrl,
      "portfolio/about"
    );
    await checkAndPush(
      "SiteSettings",
      `${prefix}Global Background`,
      cfg.appearance?.backgroundOptions?.imageUrl,
      "portfolio/general"
    );
    await checkAndPush(
      "SiteSettings",
      `${prefix}SEO OG Image`,
      cfg.seo?.ogImageUrl,
      "portfolio/general"
    );
    await checkAndPush(
      "SiteSettings",
      `${prefix}Brand Logo`,
      cfg.seo?.logoUrl,
      "portfolio/general"
    );
    await checkAndPush(
      "SiteSettings",
      `${prefix}Site Favicon`,
      cfg.seo?.faviconUrl,
      "portfolio/general"
    );
    for (const sec of cfg.sections ?? []) {
      await checkAndPush(
        "SiteSettings",
        `${prefix}Section (${sec.key}) Background`,
        sec.backgroundImageUrl,
        "portfolio/general"
      );
    }
  };

  if (settings) {
    await checkCfg(settings as unknown as SiteConfigPayload, "");
    if (settings.draft) {
      await checkCfg(settings.draft, "Draft · ");
    }
  }

  return {
    cloudinaryConfigured: isCloudinaryConfigured(),
    localAssetsCount,
    cloudinaryAssetsCount,
    brokenReferences,
  };
}

/**
 * Safely migrates local `/uploads/...` assets that still exist on disk to
 * Cloudinary, updates existing MongoDB `MediaAsset` records in-place (preserving
 * existing documents and valid URLs), and cascades new Cloudinary `secure_url`s
 * into all referencing portfolio collections.
 */
export async function migrateLocalMediaToCloudinary(options?: {
  uploadedById?: string;
  uploadsRootDir?: string;
}): Promise<MigrationExecutionResult> {
  if (!isCloudinaryConfigured()) {
    throw new Error(
      "Cloudinary credentials are not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET."
    );
  }
  if (!isDatabaseConfigured()) {
    throw new Error("MONGODB_URI is not configured.");
  }

  const uploadsRootDir =
    options?.uploadsRootDir || path.join(process.cwd(), "public", "uploads");
  await dbConnect();

  const audit = await auditMediaReferences(uploadsRootDir);
  const localMediaAssets = await MediaAsset.find({
    $or: [{ storage: "local" }, { url: { $regex: "^/uploads/" } }],
  });

  // Collect unique local URLs with their preferred Cloudinary destination folder.
  // Portfolio document references take priority over legacy upload subfolder names.
  const urlFolderMap = new Map<string, CloudinaryFolder>();
  for (const ref of audit.brokenReferences) {
    urlFolderMap.set(ref.url, ref.targetFolder);
  }
  for (const asset of localMediaAssets) {
    if (asset.url && isLegacyLocalOrLocalhostUrl(asset.url) && !urlFolderMap.has(asset.url)) {
      const rel = extractLocalUploadRelPath(asset.url) || "";
      const subFolder = rel.split("/")[0] || asset.category || "general";
      urlFolderMap.set(asset.url, resolveCloudinaryFolder(subFolder));
    }
  }

  let migratedCount = 0;
  let reusedCount = 0;
  let updatedReferencesCount = 0;
  const skippedMissingFiles: Array<{ url: string; reason: string }> = [];
  const migratedItems: MigrationExecutionResult["migratedItems"] = [];

  for (const [oldUrl, folder] of urlFolderMap.entries()) {
    const diskPath = await resolveDiskUploadPath(oldUrl, uploadsRootDir);
    if (!diskPath) {
      skippedMissingFiles.push({
        url: oldUrl,
        reason: "Local file not found under public/uploads (skipped safely without overwriting DB record).",
      });
      continue;
    }

    const buffer = await fs.readFile(diskPath);
    const filename = path.basename(diskPath);
    const { mimeType, isPdf } = inferMimeTypeFromFilename(filename);
    const fileHash = crypto.createHash("sha256").update(buffer).digest("hex");

    // Check if an identical Cloudinary file already exists in this folder
    const existingCloud = await MediaAsset.findOne({
      fileHash,
      folder,
      storage: "cloudinary",
    });

    let targetUrl: string;
    let targetPublicId: string;
    let format = "";
    let bytes = buffer.length;
    let width: number | undefined;
    let height: number | undefined;

    if (existingCloud) {
      targetUrl = existingCloud.url;
      targetPublicId = existingCloud.publicId;
      format = existingCloud.format || "";
      bytes = existingCloud.bytes || buffer.length;
      width = existingCloud.width;
      height = existingCloud.height;
      reusedCount += 1;
    } else {
      const uploaded = await uploadBufferToCloudinary({
        buffer,
        filename,
        mimeType,
        folder,
        isPdf,
      });
      targetUrl = uploaded.url;
      targetPublicId = uploaded.publicId;
      format = uploaded.format;
      bytes = uploaded.bytes;
      const fallbackDims = isPdf ? {} : readImageDimensions(buffer, mimeType);
      width = uploaded.width ?? fallbackDims.width;
      height = uploaded.height ?? fallbackDims.height;
      migratedCount += 1;
    }

    // Update any local MediaAsset records referencing this old URL
    const matchingAssets = await MediaAsset.find({
      $or: [{ url: oldUrl }, { originalUrl: oldUrl }],
    });

    if (matchingAssets.length > 0) {
      for (const assetDoc of matchingAssets) {
        assetDoc.url = targetUrl;
        assetDoc.publicId = targetPublicId;
        assetDoc.originalUrl = targetUrl;
        assetDoc.originalPublicId = targetPublicId;
        assetDoc.folder = folder;
        assetDoc.category = folderToMediaCategory(folder);
        assetDoc.fileType = isPdf ? "pdf" : "image";
        assetDoc.resourceType = isPdf ? "raw" : "image";
        assetDoc.format = format;
        assetDoc.mimeType = mimeType;
        assetDoc.fileHash = fileHash;
        assetDoc.bytes = bytes;
        if (width) assetDoc.width = width;
        if (height) assetDoc.height = height;
        assetDoc.storage = "cloudinary";
        await assetDoc.save();
      }
    } else if (!existingCloud) {
      await MediaAsset.create({
        title: filename.replace(/\.[^/.]+$/, "").slice(0, 160),
        altText: "",
        url: targetUrl,
        publicId: targetPublicId,
        originalUrl: targetUrl,
        originalPublicId: targetPublicId,
        folder,
        category: folderToMediaCategory(folder),
        fileType: isPdf ? "pdf" : "image",
        resourceType: isPdf ? "raw" : "image",
        format,
        mimeType,
        fileHash,
        bytes,
        width,
        height,
        storage: "cloudinary",
        metadata: { migratedFromLocal: true, originalFilename: filename },
        ...(options?.uploadedById ? { uploadedBy: options.uploadedById } : {}),
      });
    }

    const updatedRefs = await replaceMediaReferencesInPortfolio({
      oldUrls: [oldUrl],
      newUrl: targetUrl,
      newPublicId: targetPublicId,
      newFileType: isPdf ? "pdf" : "image",
    });

    updatedReferencesCount += updatedRefs.length;
    migratedItems.push({
      oldUrl,
      newUrl: targetUrl,
      publicId: targetPublicId,
      folder,
      updatedReferences: updatedRefs,
    });
  }

  if (migratedItems.length > 0) {
    revalidatePortfolioPaths();
  }

  return {
    migratedCount,
    reusedCount,
    updatedReferencesCount,
    skippedMissingFiles,
    migratedItems,
  };
}
