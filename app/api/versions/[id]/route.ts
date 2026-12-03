import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { dbConnect, isValidObjectId } from "@/lib/mongodb";
import { SiteVersion } from "@/models/SiteVersion";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function GET(_request: NextRequest, context: RouteContext) {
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
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid version ID.", 400);
    }
    await dbConnect();
    const version = await SiteVersion.findById(id).lean();
    if (!version) {
      return jsonError("Version snapshot not found.", 404);
    }
    return jsonOk(version);
  } catch (error) {
    return handleApiError(error, "Failed to load version snapshot");
  }
}
