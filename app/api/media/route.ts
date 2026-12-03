import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { isCloudinaryConfigured, listCloudinaryResources } from "@/lib/cloudinary";
import { folderToMediaCategory, resolveCloudinaryFolder } from "@/lib/cloudinary-url";
import { buildAllMediaUsageMap } from "@/lib/media-usage";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { mediaAssetCreateSchema } from "@/lib/validations";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { MediaAsset } from "@/models/MediaAsset";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";
import type { CloudinaryFolder, MediaCategory } from "@/types/portfolio";

export const dynamic = "force-dynamic";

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

/** Syncs existing Cloudinary resources & portfolio image URLs (excluding starter SVGs) into MediaAsset. */
async function syncExistingPortfolioMedia(uploadedById: string) {
  const [profile, education, projects, certs, experiences, skills, settings, existingAssets] =
    await Promise.all([
      Profile.findOne().sort({ updatedAt: -1 }).lean(),
      Education.find().select("institution degree coverImageUrl coverImagePublicId").lean(),
      Project.find().select("title thumbnailUrl thumbnailPublicId").lean(),
      Certificate.find().select("name fileUrl filePublicId fileType").lean(),
      Experience.find().select("title organization imageUrl imagePublicId").lean(),
      Skill.find().select("name iconUrl iconPublicId").lean(),
      SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
      MediaAsset.find().select("url publicId").lean(),
    ]);

  const seen = new Set(existingAssets.map((a) => a.url));
  const seenPublicIds = new Set(existingAssets.map((a) => a.publicId).filter(Boolean));
  const candidates: Array<{
    title: string;
    url: string;
    publicId: string;
    folder: CloudinaryFolder;
    category: MediaCategory;
    fileType: "image" | "pdf";
    resourceType: "image" | "raw";
    format?: string;
    bytes?: number;
    width?: number;
    height?: number;
    storage: "cloudinary" | "local";
    metadata?: Record<string, unknown>;
  }> = [];

  if (isCloudinaryConfigured()) {
    try {
      const remoteResources = await listCloudinaryResources(200);
      for (const remote of remoteResources) {
        if (seen.has(remote.url) || seenPublicIds.has(remote.publicId)) continue;
        seen.add(remote.url);
        seenPublicIds.add(remote.publicId);
        const baseName =
          remote.publicId.split("/").pop()?.replace(/[_-]+/g, " ").trim() ||
          "Cloudinary Asset";
        candidates.push({
          title: baseName.slice(0, 160),
          url: remote.url,
          publicId: remote.publicId,
          folder: remote.folder,
          category: folderToMediaCategory(remote.folder),
          fileType: remote.fileType,
          resourceType: remote.resourceType,
          format: remote.format,
          bytes: remote.bytes,
          width: remote.width,
          height: remote.height,
          storage: "cloudinary",
          metadata: {
            syncedFromCloudinary: true,
          },
        });
      }
    } catch (err) {
      console.warn("[Cloudinary Sync Warning]", err);
    }
  }

  const maybePush = (
    url: string | undefined,
    title: string,
    category: MediaCategory,
    publicId?: string,
    fileType: "image" | "pdf" = "image"
  ) => {
    if (!url || !url.trim()) return;
    if (url.startsWith("/images/")) return; // skip starter SVG placeholders
    if (seen.has(url)) return;
    seen.add(url);
    candidates.push({
      title,
      url,
      publicId:
        publicId ||
        (url.startsWith("/uploads/")
          ? `local/${url.replace(/^\/uploads\//, "")}`
          : `external/${Buffer.from(url).toString("base64url").slice(0, 32)}`),
      folder: resolveCloudinaryFolder(category),
      category,
      fileType,
      resourceType: fileType === "pdf" ? "raw" : "image",
      storage: url.includes("res.cloudinary.com") ? "cloudinary" : "local",
    });
  };

  if (profile) {
    maybePush(
      profile.profileImageUrl,
      `${profile.fullName} Portrait`,
      "profile",
      profile.profileImagePublicId
    );
    maybePush(
      profile.aboutConfig?.aboutImageUrl,
      "About Me Section Banner",
      "about",
      profile.aboutConfig?.aboutImagePublicId
    );
  }
  for (const edu of education) {
    maybePush(
      edu.coverImageUrl,
      `${edu.degree || edu.institution} Cover`,
      "education",
      edu.coverImagePublicId
    );
  }
  for (const p of projects) {
    maybePush(
      p.thumbnailUrl,
      `${p.title} Thumbnail`,
      "projects",
      p.thumbnailPublicId
    );
  }
  for (const c of certs) {
    maybePush(c.fileUrl, c.name, "certificates", c.filePublicId, c.fileType);
  }
  for (const ex of experiences) {
    maybePush(
      ex.imageUrl,
      `${ex.title} (${ex.organization})`,
      "general",
      ex.imagePublicId
    );
  }
  for (const s of skills) {
    maybePush(s.iconUrl, `${s.name} Icon`, "icons", s.iconPublicId);
  }
  if (settings) {
    maybePush(
      settings.appearance?.heroBackgroundImageUrl,
      "Hero Background",
      "hero-background"
    );
    maybePush(settings.appearance?.aboutImageUrl, "About Section Banner", "about");
    maybePush(
      settings.appearance?.backgroundOptions?.imageUrl,
      "Global Background",
      "section-background"
    );
    maybePush(settings.seo?.ogImageUrl, "SEO OpenGraph Image", "branding");
    maybePush(settings.seo?.logoUrl, "Brand Logo", "branding");
    maybePush(settings.seo?.faviconUrl, "Favicon", "branding");
    for (const sec of settings.sections ?? []) {
      maybePush(
        sec.backgroundImageUrl,
        `Section (${sec.key}) Background`,
        "section-background"
      );
    }
  }

  if (candidates.length > 0) {
    await MediaAsset.insertMany(
      candidates.map((c) => ({
        ...c,
        originalUrl: c.url,
        originalPublicId: c.publicId,
        uploadedBy: uploadedById,
      }))
    );
  }
}

export async function GET(request: NextRequest) {
  const { session, response } = await requireMediaAccess();
  if (response || !session) return response!;

  try {
    if (!isDatabaseConfigured()) {
      return jsonOk([]);
    }
    await dbConnect();

    if (request.nextUrl.searchParams.get("sync") === "1") {
      await syncExistingPortfolioMedia(session.user.id);
    }

    const category = request.nextUrl.searchParams.get("category");
    const folder = request.nextUrl.searchParams.get("folder");
    const q = request.nextUrl.searchParams.get("q")?.trim();

    const filter: Record<string, unknown> = {};
    if (category && category !== "all") {
      filter.category = category;
    }
    if (folder && folder !== "all") {
      filter.folder = folder;
    }
    if (q) {
      filter.$or = [
        { title: { $regex: q, $options: "i" } },
        { altText: { $regex: q, $options: "i" } },
        { url: { $regex: q, $options: "i" } },
        { publicId: { $regex: q, $options: "i" } },
        { folder: { $regex: q, $options: "i" } },
      ];
    }

    const [assets, usageMap] = await Promise.all([
      MediaAsset.find(filter).sort({ createdAt: -1 }).lean(),
      buildAllMediaUsageMap(),
    ]);

    const enriched = assets.map((asset) => ({
      ...asset,
      folder: asset.folder || resolveCloudinaryFolder(asset.category),
      usedIn: usageMap.get(asset.url) ?? [],
    }));

    return jsonOk(enriched);
  } catch (error) {
    return handleApiError(error, "Failed to fetch media assets");
  }
}

export async function POST(request: NextRequest) {
  const { session, response } = await requireMediaAccess();
  if (response || !session) return response!;

  try {
    await dbConnect();
    const body = await request.json();
    const parsed = mediaAssetCreateSchema.parse(body);

    const resolvedFolder = parsed.folder || resolveCloudinaryFolder(parsed.category);

    const created = await MediaAsset.create({
      ...parsed,
      folder: resolvedFolder,
      originalUrl: parsed.originalUrl || parsed.url,
      originalPublicId: parsed.originalPublicId || parsed.publicId,
      uploadedBy: session.user.id,
    });

    return jsonOk(created, 201);
  } catch (error) {
    return handleApiError(error, "Failed to create media record");
  }
}
