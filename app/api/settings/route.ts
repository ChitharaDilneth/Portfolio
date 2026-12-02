import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { getAdminSession } from "@/lib/auth";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { siteConfigSchema } from "@/lib/validations";
import { SiteSettings } from "@/models/SiteSettings";
import type { SiteConfigPayload } from "@/types/portfolio";

const updateSettingsRequestSchema = z.object({
  action: z.enum(["save_draft", "publish", "discard_draft", "reset_defaults"]),
  data: siteConfigSchema.optional(),
});

function extractConfig(doc: SiteConfigPayload): SiteConfigPayload {
  return {
    appearance: doc.appearance,
    sections: doc.sections,
    navigation: doc.navigation,
    seo: doc.seo,
    footer: doc.footer,
    visibility: doc.visibility,
  };
}

export async function GET(request: NextRequest) {
  try {
    const scope = request.nextUrl.searchParams.get("scope");
    if (scope === "admin") {
      const session = await getAdminSession();
      if (!session) {
        return jsonError("Unauthorized.", 401);
      }
    }

    if (!isDatabaseConfigured()) {
      return jsonOk(DEFAULT_SITE_SETTINGS);
    }
    await dbConnect();
    const doc = await SiteSettings.findOne().sort({ updatedAt: -1 }).lean();
    if (!doc) {
      return jsonOk(DEFAULT_SITE_SETTINGS);
    }

    if (scope === "admin") {
      return jsonOk(doc);
    }

    // Public response omits unpublished draft internals
    return jsonOk({
      ...extractConfig(doc),
      hasUnpublishedChanges: Boolean(doc.hasUnpublishedChanges),
      publishedAt: doc.publishedAt,
    });
  } catch (error) {
    return handleApiError(error, "Failed to fetch website settings");
  }
}

export async function PUT(request: NextRequest) {
  const { session, response } = await requireAdminApi("appearance");
  if (response || !session) return response!;

  try {
    const body = await request.json();
    const { action, data } = updateSettingsRequestSchema.parse(body);

    let existing = await SiteSettings.findOne().sort({ updatedAt: -1 });
    if (!existing) {
      existing = await SiteSettings.create({
        ...extractConfig(DEFAULT_SITE_SETTINGS),
        draft: null,
        hasUnpublishedChanges: false,
        updatedBy: session.user.id,
      });
    }

    if (action === "save_draft") {
      if (!data) {
        return jsonError("Settings payload is required to save draft.", 400);
      }
      existing.draft = data;
      existing.hasUnpublishedChanges = true;
      existing.updatedBy = session.user.id as unknown as typeof existing.updatedBy;
      await existing.save();
      return jsonOk(existing.toObject());
    }

    if (action === "publish") {
      const source = data ?? existing.draft ?? extractConfig(existing);
      existing.appearance = source.appearance;
      existing.sections = source.sections;
      existing.navigation = source.navigation;
      existing.seo = source.seo;
      existing.footer = source.footer;
      existing.visibility = source.visibility;
      existing.draft = null;
      existing.hasUnpublishedChanges = false;
      existing.publishedAt = new Date();
      existing.updatedBy = session.user.id as unknown as typeof existing.updatedBy;
      await existing.save();
      revalidatePortfolioPaths();
      return jsonOk(existing.toObject());
    }

    if (action === "discard_draft") {
      existing.draft = null;
      existing.hasUnpublishedChanges = false;
      await existing.save();
      return jsonOk(existing.toObject());
    }

    // reset_defaults
    const defaults = extractConfig(DEFAULT_SITE_SETTINGS);
    existing.appearance = defaults.appearance;
    existing.sections = defaults.sections;
    existing.navigation = defaults.navigation;
    existing.seo = defaults.seo;
    existing.footer = defaults.footer;
    existing.visibility = defaults.visibility;
    existing.draft = null;
    existing.hasUnpublishedChanges = false;
    existing.publishedAt = new Date();
    existing.updatedBy = session.user.id as unknown as typeof existing.updatedBy;
    await existing.save();
    revalidatePortfolioPaths();
    return jsonOk(existing.toObject());
  } catch (error) {
    return handleApiError(error, "Failed to update website settings");
  }
}
