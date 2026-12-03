import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { SiteVersion } from "@/models/SiteVersion";

export const dynamic = "force-dynamic";

export async function GET() {
  const session = await getAdminSession();
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const canView =
    hasAdminPermission(session, "appearance") ||
    hasAdminPermission(session, "layout") ||
    hasAdminPermission(session, "settings");
  if (!canView) {
    return jsonError("Forbidden.", 403);
  }

  try {
    if (!isDatabaseConfigured()) {
      return jsonOk([]);
    }
    await dbConnect();
    const versions = await SiteVersion.find()
      .sort({ versionNumber: -1, createdAt: -1 })
      .limit(50)
      .lean();
    return jsonOk(versions);
  } catch (error) {
    return handleApiError(error, "Failed to load version history");
  }
}
