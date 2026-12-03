import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import {
  createSignedUploadParams,
  isCloudinaryConfigured,
  validateUploadInputs,
} from "@/lib/cloudinary";
import { dbConnect, isDatabaseConfigured, isValidObjectId } from "@/lib/mongodb";
import { cloudinarySignSchema } from "@/lib/validations";
import { MediaAsset } from "@/models/MediaAsset";

const VALID_SIGN_FOLDERS = new Set([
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
    const body = await request.json();
    const parsed = cloudinarySignSchema.parse(body);

    if (!VALID_SIGN_FOLDERS.has(parsed.folder.toLowerCase())) {
      return jsonError("Invalid Cloudinary upload folder specified.", 400);
    }

    const { isPdf, cloudinaryFolder } = validateUploadInputs(
      parsed.mimeType,
      parsed.fileSize,
      parsed.folder
    );

    if (parsed.replaceAssetId && !isValidObjectId(parsed.replaceAssetId)) {
      return jsonError("Invalid replace asset identifier.", 400);
    }

    // Check for duplicate file in same folder to avoid unnecessary duplicate uploads
    if (
      !parsed.skipDedupe &&
      !parsed.replaceAssetId &&
      parsed.fileHash &&
      isDatabaseConfigured() &&
      isCloudinaryConfigured()
    ) {
      await dbConnect();
      const existing = await MediaAsset.findOne({
        fileHash: parsed.fileHash,
        folder: cloudinaryFolder,
        storage: "cloudinary",
      }).lean();

      if (existing) {
        return jsonOk({
          mode: "reuse",
          asset: existing,
        });
      }
    }

    if (!isCloudinaryConfigured()) {
      if (process.env.NODE_ENV === "production") {
        return jsonError(
          "Cloud file storage (Cloudinary) is not configured in production.",
          503
        );
      }
      return jsonOk({ mode: "server-fallback" });
    }

    const signed = createSignedUploadParams({
      folder: cloudinaryFolder,
      resourceType: isPdf ? "raw" : "image",
    });

    return jsonOk({
      mode: "cloudinary",
      ...signed,
    });
  } catch (error) {
    if (
      error instanceof Error &&
      (error.message.includes("Unsupported file type") ||
        error.message.includes("File size exceeds") ||
        error.message.includes("Only approved image formats"))
    ) {
      return jsonError(error.message, 400);
    }
    return handleApiError(error, "Failed to generate Cloudinary upload signature.");
  }
}
