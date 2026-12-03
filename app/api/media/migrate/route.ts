import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { hasAdminPermission } from "@/lib/auth";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import {
  auditMediaReferences,
  migrateLocalMediaToCloudinary,
} from "@/lib/media-migration";

export const dynamic = "force-dynamic";

export async function GET() {
  const { session, response } = await requireAdminApi();
  if (response || !session) return response!;

  const allowed =
    hasAdminPermission(session, "profile") ||
    hasAdminPermission(session, "content") ||
    hasAdminPermission(session, "settings");
  if (!allowed) {
    return jsonError("Forbidden.", 403);
  }

  try {
    const audit = await auditMediaReferences();
    return jsonOk(audit);
  } catch (error) {
    return handleApiError(error, "Failed to audit portfolio media references");
  }
}

export async function POST() {
  const { session, response } = await requireAdminApi();
  if (response || !session) return response!;

  const allowed =
    hasAdminPermission(session, "profile") ||
    hasAdminPermission(session, "content") ||
    hasAdminPermission(session, "settings");
  if (!allowed) {
    return jsonError("Forbidden.", 403);
  }

  if (!isCloudinaryConfigured()) {
    return jsonError(
      "Cloudinary credentials are missing. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
      503
    );
  }

  try {
    const result = await migrateLocalMediaToCloudinary({
      uploadedById: session.user.id,
    });
    return jsonOk(result);
  } catch (error) {
    return handleApiError(error, "Failed to migrate local media to Cloudinary");
  }
}
