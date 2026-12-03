import crypto from "crypto";
import type { NextRequest } from "next/server";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import {
  folderToMediaCategory,
  isCloudinaryConfigured,
  resolveCloudinaryFolder,
  validateAndUploadFile,
  type UploadFolder,
} from "@/lib/cloudinary";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { imageTransformSchema } from "@/lib/validations";
import { MediaAsset } from "@/models/MediaAsset";
import type { MediaCategory } from "@/types/portfolio";

const VALID_FOLDERS = new Set<string>([
  "profile",
  "hero-background",
  "about",
  "education",
  "projects",
  "certificates",
  "cv",
  "icons",
  "branding",
  "section-background",
  "experience",
  "general",
  "other",
  "portfolio/profile",
  "portfolio/education",
  "portfolio/certificates",
  "portfolio/projects",
  "portfolio/about",
  "portfolio/general",
]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return jsonError("Unauthorized. Administrator authentication required.", 401);
  }

  const canUpload =
    hasAdminPermission(session, "profile") ||
    hasAdminPermission(session, "content") ||
    hasAdminPermission(session, "appearance") ||
    hasAdminPermission(session, "layout") ||
    hasAdminPermission(session, "settings");
  if (!canUpload) {
    return jsonError("Forbidden. Missing permission to upload media.", 403);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "projects") as UploadFolder;

    if (!VALID_FOLDERS.has(folderRaw)) {
      return jsonError("Invalid upload folder specified.", 400);
    }

    if (!(file instanceof File)) {
      return jsonError("No file provided in form data.", 400);
    }

    const categoryRaw = formData.get("category");
    const category = (
      categoryRaw ? String(categoryRaw) : folderToMediaCategory(folderRaw)
    ) as MediaCategory;

    const titleRaw = formData.get("title");
    const title =
      (titleRaw ? String(titleRaw).trim() : "") ||
      file.name.replace(/\.[^/.]+$/, "") ||
      "Uploaded Asset";
    const altText = String(formData.get("altText") || "").trim();
    const originalUrl = String(formData.get("originalUrl") || "").trim();
    const originalPublicId = String(formData.get("originalPublicId") || "").trim();
    const transformRaw = formData.get("transformSettings");
    const saveToLibrary = String(formData.get("saveToLibrary") ?? "true") !== "false";
    const skipDedupe = String(formData.get("skipDedupe") ?? "false") === "true";

    let parsedTransform;
    if (transformRaw && typeof transformRaw === "string") {
      try {
        parsedTransform = imageTransformSchema.parse(JSON.parse(transformRaw));
      } catch {
        return jsonError("Invalid image transform settings.", 400);
      }
    }

    // Check for duplicate upload in MongoDB before calling Cloudinary
    const targetFolder = resolveCloudinaryFolder(folderRaw);
    if (!skipDedupe && !parsedTransform && isDatabaseConfigured() && isCloudinaryConfigured()) {
      const buf = Buffer.from(await file.arrayBuffer());
      const hash = crypto.createHash("sha256").update(buf).digest("hex");
      await dbConnect();
      const existing = await MediaAsset.findOne({
        fileHash: hash,
        folder: targetFolder,
        storage: "cloudinary",
      }).lean();
      if (existing) {
        return jsonOk(
          {
            url: existing.url,
            publicId: existing.publicId,
            folder: existing.folder || targetFolder,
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
          },
          200
        );
      }
    }

    const uploaded = await validateAndUploadFile(file, folderRaw);

    let asset = null;
    if (saveToLibrary && isDatabaseConfigured()) {
      await dbConnect();
      asset = await MediaAsset.create({
        title: title.slice(0, 160),
        altText: altText.slice(0, 240),
        url: uploaded.url,
        publicId: uploaded.publicId,
        originalUrl: originalUrl || uploaded.url,
        originalPublicId: originalPublicId || uploaded.publicId,
        folder: uploaded.folder,
        category,
        fileType: uploaded.fileType,
        resourceType: uploaded.resourceType,
        format: uploaded.format,
        mimeType: uploaded.mimeType,
        fileHash: uploaded.fileHash,
        bytes: uploaded.bytes,
        width: uploaded.width,
        height: uploaded.height,
        storage: uploaded.storage,
        transformSettings: parsedTransform,
        metadata: uploaded.metadata,
        uploadedBy: session.user.id,
      });
    }

    return jsonOk({ ...uploaded, asset }, 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "File upload failed.";
    return jsonError(message, 400);
  }
}
