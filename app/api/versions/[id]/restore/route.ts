import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { dbConnect, isValidObjectId } from "@/lib/mongodb";
import { SiteSettings } from "@/models/SiteSettings";
import { SiteVersion } from "@/models/SiteVersion";
import type { SiteConfigPayload } from "@/types/portfolio";

interface RouteContext {
  params: Promise<{ id: string }>;
}

export async function POST(_request: NextRequest, context: RouteContext) {
  const session = await getAdminSession();
  if (!session) {
    return jsonError("Unauthorized.", 401);
  }
  const canRestore =
    hasAdminPermission(session, "appearance") ||
    hasAdminPermission(session, "layout") ||
    hasAdminPermission(session, "settings");
  if (!canRestore) {
    return jsonError("Forbidden. Missing settings/appearance permission.", 403);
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

    const restoredDraft = JSON.parse(
      JSON.stringify(version.publishedConfig)
    ) as SiteConfigPayload;

    let settings = await SiteSettings.findOne().sort({ updatedAt: -1 });
    if (!settings) {
      settings = await SiteSettings.create({
        appearance: DEFAULT_SITE_SETTINGS.appearance,
        sections: DEFAULT_SITE_SETTINGS.sections,
        navigation: DEFAULT_SITE_SETTINGS.navigation,
        seo: DEFAULT_SITE_SETTINGS.seo,
        footer: DEFAULT_SITE_SETTINGS.footer,
        visibility: DEFAULT_SITE_SETTINGS.visibility,
        draft: restoredDraft,
        hasUnpublishedChanges: true,
        updatedBy: session.user.id,
      });
    } else {
      // IMPORTANT: Restore ONLY into draft so live website never changes until explicit Publish
      settings.draft = restoredDraft;
      settings.hasUnpublishedChanges = true;
      settings.updatedBy = session.user.id as unknown as typeof settings.updatedBy;
      await settings.save();
    }

    return jsonOk({
      restoredVersionNumber: version.versionNumber,
      settings: settings.toObject(),
    });
  } catch (error) {
    return handleApiError(error, "Failed to restore version to draft");
  }
}
