import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { buildCloudinaryTransformedUrl, deleteStoredAssetFile } from "@/lib/cloudinary";
import { findMediaUrlUsage } from "@/lib/media-usage";
import { dbConnect, isValidObjectId } from "@/lib/mongodb";
import { mediaAssetUpdateSchema } from "@/lib/validations";
import { MediaAsset } from "@/models/MediaAsset";

export const dynamic = "force-dynamic";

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

export async function PATCH(request: NextRequest, context: RouteContext) {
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

    const body = await request.json();
    const parsed = mediaAssetUpdateSchema.parse(body);

    const update: Record<string, unknown> = { ...parsed };

    // If transformSettings were updated for a Cloudinary asset and no custom url was uploaded, compute lossless transformed URL from originalUrl
    if (
      parsed.transformSettings &&
      !parsed.url &&
      existing.storage === "cloudinary" &&
      existing.originalUrl.includes("res.cloudinary.com")
    ) {
      update.url = buildCloudinaryTransformedUrl(
        existing.originalUrl,
        parsed.transformSettings
      );
    }

    const updated = await MediaAsset.findByIdAndUpdate(
      id,
      { $set: update },
      { returnDocument: "after", runValidators: true }
    ).lean();

    const usageMap = await findMediaUrlUsage(updated?.url || existing.url);
    revalidatePortfolioPaths();

    return jsonOk({
      ...updated,
      usedIn: usageMap.get(updated?.url || existing.url) ?? [],
    });
  } catch (error) {
    return handleApiError(error, "Failed to update media asset");
  }
}

export async function DELETE(request: NextRequest, context: RouteContext) {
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

    const usageMap = await findMediaUrlUsage(existing.url);
    const usedIn = usageMap.get(existing.url) ?? [];
    const force = request.nextUrl.searchParams.get("force") === "true";

    if (usedIn.length > 0 && !force) {
      return jsonError(
        `This asset is currently used by: ${usedIn.join(", ")}. Confirm force delete to proceed.`,
        409,
        usedIn
      );
    }

    await MediaAsset.findByIdAndDelete(id);

    // Only delete underlying file if no remaining MediaAsset shares the same publicId
    const remainingSameFile = await MediaAsset.countDocuments({
      publicId: existing.publicId,
    });
    if (remainingSameFile === 0) {
      await deleteStoredAssetFile(
        existing.publicId,
        existing.storage,
        existing.fileType
      );
    }

    revalidatePortfolioPaths();

    return jsonOk({ deletedId: id, usedIn });
  } catch (error) {
    return handleApiError(error, "Failed to delete media asset");
  }
}
