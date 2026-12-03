import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import {
  deleteStoredAssetFile,
  resolveCloudinaryFolder,
  validateAndUploadFile,
  type UploadFolder,
} from "@/lib/cloudinary";
import { replaceMediaReferencesInPortfolio } from "@/lib/media-usage";
import { dbConnect, isValidObjectId } from "@/lib/mongodb";
import { mediaReplaceJsonSchema } from "@/lib/validations";
import { MediaAsset } from "@/models/MediaAsset";

interface RouteContext {
  params: Promise<{ id: string }>;
}

async function requireMediaAccess() {
  const session = await getAdminSession();
  if (!session) {
    return { session: null, response: jsonError("Unauthorized.", 401) };
  }
  const allowed =
    hasAdminPermission(session, "profile") ||
    hasAdminPermission(session, "content") ||
    hasAdminPermission(session, "appearance") ||
    hasAdminPermission(session, "layout") ||
    hasAdminPermission(session, "settings");
  if (!allowed) {
    return { session: null, response: jsonError("Forbidden.", 403) };
  }
  return { session, response: null };
}

export async function POST(request: NextRequest, context: RouteContext) {
  const { session, response } = await requireMediaAccess();
  if (response || !session) return response!;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid media asset identifier.", 400);
    }

    await dbConnect();
    const existing = await MediaAsset.findById(id);
    if (!existing) {
      return jsonError("Media asset not found.", 404);
    }

    const oldUrl = existing.url;
    const oldOriginalUrl = existing.originalUrl;
    const oldPublicId = existing.publicId;
    const oldStorage = existing.storage;
    const oldFileType = existing.fileType;

    const targetFolder = (existing.folder ||
      resolveCloudinaryFolder(existing.category)) as UploadFolder;

    let replacementData: {
      url: string;
      publicId: string;
      folder: string;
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
    };

    const contentType = request.headers.get("content-type") || "";
    if (contentType.includes("multipart/form-data")) {
      const formData = await request.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return jsonError("No replacement file provided.", 400);
      }
      const uploaded = await validateAndUploadFile(file, targetFolder);
      replacementData = uploaded;
    } else {
      const body = await request.json();
      const parsed = mediaReplaceJsonSchema.parse(body);
      replacementData = {
        url: parsed.url,
        publicId: parsed.publicId,
        folder: parsed.folder || targetFolder,
        fileType: parsed.fileType,
        resourceType: parsed.resourceType,
        format: parsed.format || "",
        mimeType: parsed.mimeType || "",
        fileHash: parsed.fileHash || "",
        bytes: parsed.bytes,
        width: parsed.width,
        height: parsed.height,
        storage: parsed.storage,
        metadata: parsed.metadata,
      };
    }

    const updatedAsset = await MediaAsset.findByIdAndUpdate(
      id,
      {
        $set: {
          url: replacementData.url,
          publicId: replacementData.publicId,
          originalUrl: replacementData.url,
          originalPublicId: replacementData.publicId,
          folder: replacementData.folder,
          fileType: replacementData.fileType,
          resourceType: replacementData.resourceType,
          format: replacementData.format,
          mimeType: replacementData.mimeType,
          fileHash: replacementData.fileHash,
          bytes: replacementData.bytes,
          width: replacementData.width,
          height: replacementData.height,
          storage: replacementData.storage,
          metadata: replacementData.metadata,
          transformSettings: undefined,
        },
      },
      { returnDocument: "after", runValidators: true }
    ).lean();

    // Cascade URL/publicId replacement across portfolio models referencing the old asset
    const updatedReferences = await replaceMediaReferencesInPortfolio({
      oldUrls: [oldUrl, oldOriginalUrl].filter(Boolean),
      newUrl: replacementData.url,
      newPublicId: replacementData.publicId,
      newFileType: replacementData.fileType,
    });

    // Clean up previous Cloudinary file when replaced by a new publicId (preserve existing local uploads)
    if (
      oldPublicId &&
      oldPublicId !== replacementData.publicId &&
      oldStorage === "cloudinary"
    ) {
      const stillReferenced = await MediaAsset.countDocuments({
        publicId: oldPublicId,
      });
      if (stillReferenced === 0) {
        await deleteStoredAssetFile(oldPublicId, oldStorage, oldFileType);
      }
    }

    revalidatePortfolioPaths();

    return jsonOk({
      asset: {
        ...updatedAsset,
        usedIn: updatedReferences,
      },
      updatedReferences,
    });
  } catch (error) {
    return handleApiError(error, "Failed to replace media asset");
  }
}
