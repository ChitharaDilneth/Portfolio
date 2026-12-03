import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminPermission, AdminRole, SiteConfigPayload } from "@/types/portfolio";

let mockSession: {
  user: {
    id: string;
    email: string;
    name: string;
    role: AdminRole;
    permissions: AdminPermission[];
  };
} | null = null;

vi.mock("@/lib/auth", async () => {
  const actual = await vi.importActual<typeof import("@/lib/auth")>("@/lib/auth");
  return {
    ...actual,
    getAdminSession: vi.fn(async () => mockSession),
  };
});

vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import { DELETE as deleteMedia, PATCH as patchMedia } from "@/app/api/media/[id]/route";
import { GET as getMedia, POST as postMedia } from "@/app/api/media/route";
import { PUT as putProfile } from "@/app/api/profile/route";
import { PUT as putSettings } from "@/app/api/settings/route";
import { POST as postUpload } from "@/app/api/upload/route";
import { POST as restoreVersion } from "@/app/api/versions/[id]/restore/route";
import { GET as getVersions } from "@/app/api/versions/route";
import { buildCloudinaryTransformedUrl } from "@/lib/cloudinary";
import { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import {
  computeWheelZoom,
  fitAspectCropRect,
  moveCropRect,
  panImagePosition,
  resizeCropRect,
} from "@/lib/image-crop";
import { getPortfolioData } from "@/lib/portfolio-data";
import { buildCustomThemeCss } from "@/lib/theme-css";
import { Admin } from "@/models/Admin";
import { MediaAsset } from "@/models/MediaAsset";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { SiteVersion } from "@/models/SiteVersion";

let mongod: MongoMemoryServer;
let superAdminId: string;
let moderatorId: string;
let savedCloudName: string | undefined;
let savedApiKey: string | undefined;
let savedApiSecret: string | undefined;

function makeJsonReq(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

// Valid 1x1 PNG buffer (68 bytes)
const TINY_PNG_BYTES = Buffer.from(
  "89504e470d0a1a0a0000000d49484452000000010000000108060000001f15c4890000000d49444154789c6360606060000000050001a5f645400000000049454e44ae426082",
  "hex"
);

describe("Advanced CMS Phases 2-5 (Media, Image Editor, Appearance Studio, Page Builder, Version History)", () => {
  beforeAll(async () => {
    savedCloudName = process.env.CLOUDINARY_CLOUD_NAME;
    savedApiKey = process.env.CLOUDINARY_API_KEY;
    savedApiSecret = process.env.CLOUDINARY_API_SECRET;
    delete process.env.CLOUDINARY_CLOUD_NAME;
    delete process.env.CLOUDINARY_API_KEY;
    delete process.env.CLOUDINARY_API_SECRET;

    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-32-characters";
    await mongoose.connect(process.env.MONGODB_URI);

    const superAdmin = await Admin.create({
      name: "Super Admin",
      email: "super-adv@cms.dev",
      passwordHash: await bcrypt.hash("SuperPass123!", 10),
      role: "superadmin",
      permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
    });
    superAdminId = superAdmin._id.toString();

    const moderator = await Admin.create({
      name: "Inbox Moderator",
      email: "inbox-adv@cms.dev",
      passwordHash: await bcrypt.hash("ModPass123!", 10),
      role: "editor",
      permissions: ["messages"],
    });
    moderatorId = moderator._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
    if (savedCloudName !== undefined) process.env.CLOUDINARY_CLOUD_NAME = savedCloudName;
    if (savedApiKey !== undefined) process.env.CLOUDINARY_API_KEY = savedApiKey;
    if (savedApiSecret !== undefined) process.env.CLOUDINARY_API_SECRET = savedApiSecret;
  });

  beforeEach(async () => {
    mockSession = {
      user: {
        id: superAdminId,
        email: "super-adv@cms.dev",
        name: "Super Admin",
        role: "superadmin",
        permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
      },
    };
    await Promise.all([
      MediaAsset.deleteMany({}),
      Profile.deleteMany({}),
      Project.deleteMany({}),
      SiteSettings.deleteMany({}),
      SiteVersion.deleteMany({}),
    ]);
  });

  it("uploads valid PNG via local dev fallback, stores MediaAsset metadata, blocks deleting in-use images without force=true, and supports Cloudinary lossless transforms", async () => {
    // Reject invalid extension / folder
    const badFile = new File(["not-an-image"], "payload.exe", {
      type: "application/x-msdownload",
    });
    const badForm = new FormData();
    badForm.set("file", badFile);
    badForm.set("folder", "projects");
    const badRes = await postUpload(
      new NextRequest("http://localhost/api/upload", {
        method: "POST",
        body: badForm,
      })
    );
    expect(badRes.status).toBe(400);

    // Upload valid 1x1 PNG
    const pngFile = new File([TINY_PNG_BYTES], "test-thumb.png", {
      type: "image/png",
    });
    const uploadForm = new FormData();
    uploadForm.set("file", pngFile);
    uploadForm.set("folder", "projects");
    uploadForm.set("title", "AI Vision Thumbnail");

    const upRes = await postUpload(
      new NextRequest("http://localhost/api/upload", {
        method: "POST",
        body: uploadForm,
      })
    );
    expect(upRes.status).toBe(201);
    const upJson = await upRes.json();
    expect(upJson.data.asset._id).toBeTruthy();
    expect(upJson.data.width).toBe(1);
    expect(upJson.data.height).toBe(1);

    const assetId = upJson.data.asset._id as string;
    const assetUrl = upJson.data.url as string;

    // Attach image URL to a Project so usage check blocks unforced delete
    await Project.create({
      title: "Vision Transformer Demo",
      slug: "vision-transformer-demo",
      category: "Computer Vision",
      summary: "Object detection showcase project.",
      description: "Full description of object detection showcase project.",
      thumbnailUrl: assetUrl,
      technologies: ["PyTorch"],
      completionDate: "2026-01",
      order: 0,
    });

    const listRes = await getMedia(makeJsonReq("http://localhost/api/media?category=projects", "GET"));
    expect(listRes.status).toBe(200);
    const listJson = await listRes.json();
    expect(listJson.data).toHaveLength(1);
    expect(listJson.data[0].usedIn[0]).toContain("Project Thumbnail: Vision Transformer Demo");

    // Attempt delete without ?force=true -> 409 Conflict
    const conflictRes = await deleteMedia(
      makeJsonReq(`http://localhost/api/media/${assetId}`, "DELETE"),
      { params: Promise.resolve({ id: assetId }) }
    );
    expect(conflictRes.status).toBe(409);

    // Force delete cleans up asset record and temp file
    const forceRes = await deleteMedia(
      makeJsonReq(`http://localhost/api/media/${assetId}?force=true`, "DELETE"),
      { params: Promise.resolve({ id: assetId }) }
    );
    expect(forceRes.status).toBe(200);

    // Cloudinary lossless transform preserves originalUrl on PATCH
    const cloudAssetRes = await postMedia(
      makeJsonReq("http://localhost/api/media", "POST", {
        title: "Hero Portrait",
        url: "https://res.cloudinary.com/demo/image/upload/v1234/portfolio/profile/portrait.png",
        publicId: "portfolio/profile/portrait",
        originalUrl:
          "https://res.cloudinary.com/demo/image/upload/v1234/portfolio/profile/portrait.png",
        originalPublicId: "portfolio/profile/portrait",
        category: "profile",
        fileType: "image",
        storage: "cloudinary",
        bytes: 4096,
      })
    );
    expect(cloudAssetRes.status).toBe(201);
    const cloudAsset = (await cloudAssetRes.json()).data;

    const patchRes = await patchMedia(
      makeJsonReq(`http://localhost/api/media/${cloudAsset._id}`, "PATCH", {
        transformSettings: {
          aspectPreset: "1:1",
          rotation: 90,
          flipX: true,
          flipY: false,
          zoom: 1.4,
          objectFit: "cover",
          focalX: 40,
          focalY: 30,
          scale: 1,
        },
      }),
      { params: Promise.resolve({ id: cloudAsset._id }) }
    );
    expect(patchRes.status).toBe(200);
    const patched = (await patchRes.json()).data;
    expect(patched.originalUrl).toBe(
      "https://res.cloudinary.com/demo/image/upload/v1234/portfolio/profile/portrait.png"
    );
    expect(patched.url).toContain("a_90/a_hflip");
    expect(
      buildCloudinaryTransformedUrl(patched.originalUrl, {
        aspectPreset: "4:5",
        rotation: 180,
        flipX: false,
        flipY: true,
        zoom: 1,
        objectFit: "cover",
        focalX: 50,
        focalY: 50,
        scale: 1,
      })
    ).toContain("a_180/a_vflip");
  });

  it("preserves exact default CSS when uncustomized and emits responsive desktop/tablet/mobile rules when customized", () => {
    const defaultPayload: SiteConfigPayload = {
      appearance: DEFAULT_SITE_SETTINGS.appearance,
      sections: DEFAULT_SITE_SETTINGS.sections,
      navigation: DEFAULT_SITE_SETTINGS.navigation,
      seo: DEFAULT_SITE_SETTINGS.seo,
      footer: DEFAULT_SITE_SETTINGS.footer,
      visibility: DEFAULT_SITE_SETTINGS.visibility,
    };

    // Exact default appearance produces zero overriding CSS rules
    expect(buildCustomThemeCss(defaultPayload)).toBe("");

    const customized: SiteConfigPayload = {
      ...defaultPayload,
      appearance: {
        ...defaultPayload.appearance,
        buttonStyle: "pill",
        extendedColors: {
          headingColor: "#7C3AED",
          borderColor: "#3F3F46",
        },
        buttonOptions: {
          size: "lg",
          borderRadiusPx: 999,
          hoverEffect: "lift",
          shadow: "strong",
        },
      },
      sections: defaultPayload.sections.map((s) =>
        s.key === "projects"
          ? {
              ...s,
              responsive: {
                desktop: { paddingY: "120px", headingScale: 120 },
                tablet: { paddingY: "88px", headingScale: 105 },
                mobile: { paddingY: "64px", headingScale: 90, align: "center" as const },
              },
            }
          : s
      ),
    };

    const css = buildCustomThemeCss(customized);
    expect(css).toContain("#7C3AED");
    expect(css).toContain("#projects");
    expect(css).toContain("@media (min-width: 768px) and (max-width: 1023px)");
    expect(css).toContain("@media (max-width: 767px)");
  });

  it("handles direct mouse crop move, 8-handle ratio-locked/free resizing, Shift override, image panning, and wheel zoom accurately", () => {
    // Aspect preset fitting on a 16:9 stage
    const square = fitAspectCropRect(16 / 9, 1);
    expect(Math.abs((square.width / square.height) * (16 / 9) - 1)).toBeLessThan(0.05);

    // Move crop clamped inside 0..100 and Shift axis-lock
    const moved = moveCropRect(square, 12, -8, false);
    expect(moved.width).toBe(square.width);
    expect(moved.height).toBe(square.height);
    const axisLocked = moveCropRect(square, 18, 4, true);
    expect(axisLocked.y).toBe(square.y);

    // Corner resize in 4:5 ratio-locked mode keeps exact 4:5 rendered ratio
    const portraitRect = fitAspectCropRect(4 / 3, 4 / 5);
    const resizedSE = resizeCropRect(portraitRect, "se", -10, -5, 4 / 3, 4 / 5, false);
    expect(Math.abs((resizedSE.width / resizedSE.height) * (4 / 3) - 4 / 5)).toBeLessThan(0.05);

    // Side handle resize keeps opposite side anchored & respects 16:9 ratio
    const wideRect = fitAspectCropRect(1, 16 / 9);
    const resizedW = resizeCropRect(wideRect, "w", 10, 0, 1, 16 / 9, false);
    expect(Math.abs((resizedW.width / resizedW.height) * 1 - 16 / 9)).toBeLessThan(0.05);
    expect(Math.abs(resizedW.x + resizedW.width - (wideRect.x + wideRect.width))).toBeLessThan(0.1);

    // Shift + Drag overrides locked ratio for free resize
    const freeShift = resizeCropRect(portraitRect, "e", 12, 0, 4 / 3, 4 / 5, true);
    expect(freeShift.width).toBeGreaterThan(portraitRect.width);
    expect(freeShift.height).toBe(portraitRect.height);

    // Pan image focal point & zoom wheel clamping
    const panned = panImagePosition(50, 50, -15, 25, false);
    expect(panned).toEqual({ focalX: 35, focalY: 75 });
    expect(computeWheelZoom(1, -120)).toBe(1.1);
    expect(computeWheelZoom(3, -120)).toBe(3);
    expect(computeWheelZoom(0.5, 120)).toBe(0.5);
  });

  it("creates sequential Version History snapshots on Publish and restores safely into Draft without overwriting Live", async () => {
    const baseConfig: SiteConfigPayload = {
      appearance: DEFAULT_SITE_SETTINGS.appearance,
      sections: DEFAULT_SITE_SETTINGS.sections,
      navigation: DEFAULT_SITE_SETTINGS.navigation,
      seo: DEFAULT_SITE_SETTINGS.seo,
      footer: DEFAULT_SITE_SETTINGS.footer,
      visibility: DEFAULT_SITE_SETTINGS.visibility,
    };

    // Publish Version 1
    const v1Config: SiteConfigPayload = {
      ...baseConfig,
      seo: { ...baseConfig.seo, siteTitle: "Portfolio V1" },
    };
    const pub1 = await putSettings(
      makeJsonReq("http://localhost/api/settings", "PUT", {
        action: "publish",
        data: v1Config,
        versionDescription: "Initial release",
      })
    );
    expect(pub1.status).toBe(200);

    // Publish Version 2
    const v2Config: SiteConfigPayload = {
      ...baseConfig,
      seo: { ...baseConfig.seo, siteTitle: "Portfolio V2" },
    };
    const pub2 = await putSettings(
      makeJsonReq("http://localhost/api/settings", "PUT", {
        action: "publish",
        data: v2Config,
        versionDescription: "Updated title to V2",
      })
    );
    expect(pub2.status).toBe(200);

    const verListRes = await getVersions();
    expect(verListRes.status).toBe(200);
    const versions = (await verListRes.json()).data as Array<{
      _id: string;
      versionNumber: number;
      description: string;
      changedFields: string[];
    }>;
    expect(versions).toHaveLength(2);
    expect(versions[0].versionNumber).toBe(2);
    expect(versions[1].versionNumber).toBe(1);
    expect(versions[0].changedFields.some((f) => f.includes("SEO"))).toBe(true);

    // Restore v1 -> ONLY updates Draft, Live stays Portfolio V2
    const restoreRes = await restoreVersion(
      makeJsonReq(`http://localhost/api/versions/${versions[1]._id}/restore`, "POST"),
      { params: Promise.resolve({ id: versions[1]._id }) }
    );
    expect(restoreRes.status).toBe(200);

    const publicLive = await getPortfolioData();
    expect(publicLive.settings.seo.siteTitle).toBe("Portfolio V2");

    const draftPreview = await getPortfolioData({ includeDraftPreview: true });
    expect(draftPreview.settings.seo.siteTitle).toBe("Portfolio V1");

    const versionPreview = await getPortfolioData({
      previewVersionId: versions[1]._id,
    });
    expect(versionPreview.settings.seo.siteTitle).toBe("Portfolio V1");
    expect(versionPreview.isPreviewMode).toBe(true);
  });

  it("enforces authentication and RBAC permissions on media and version endpoints", async () => {
    mockSession = null;
    expect((await getVersions()).status).toBe(401);
    expect(
      (await getMedia(makeJsonReq("http://localhost/api/media", "GET"))).status
    ).toBe(401);

    // Moderator with only "messages" permission is blocked with 403
    mockSession = {
      user: {
        id: moderatorId,
        email: "inbox-adv@cms.dev",
        name: "Inbox Moderator",
        role: "editor",
        permissions: ["messages"],
      },
    };
    expect((await getVersions()).status).toBe(403);
    expect(
      (await getMedia(makeJsonReq("http://localhost/api/media", "GET"))).status
    ).toBe(403);
  });

  it("persists full About Me customization (dynamic cards, colors, layout, divider, visibility) via PUT /api/profile", async () => {
    const res = await putProfile(
      makeJsonReq("http://localhost/api/profile", "PUT", {
        ...DEFAULT_PROFILE,
        aboutHeading: "About Chithara",
        aboutBio: "Updated dynamic About Me biography stored cleanly via API.",
        aboutCards: [
          {
            title: "AI Systems",
            description: "Machine learning architectures and model evaluation.",
            highlights: [],
            iconKey: "brain-circuit",
            isVisible: true,
          },
          {
            title: "Research Craft",
            description: "Translating academic theory into clean production software.",
            highlights: [],
            iconKey: "rocket",
            isVisible: true,
          },
        ],
        aboutConfig: {
          sectionEnabled: true,
          outerBackground: "#F5F6F7",
          containerBackground: "#101018",
          headingColor: "#E9D5FF",
          dividerColor: "#8B5CF6",
          showDivider: true,
          showCornerGlows: false,
          gridColumns: 2,
          cardBackground: "#1A1826",
          cardBorderColor: "#8B5CF6",
        },
      })
    );
    expect(res.status).toBe(200);

    const data = await getPortfolioData();
    expect(data.profile.aboutHeading).toBe("About Chithara");
    expect(data.profile.aboutCards).toHaveLength(2);
    expect(data.profile.aboutCards?.[0].iconKey).toBe("brain-circuit");
    expect(data.profile.aboutConfig?.gridColumns).toBe(2);
    expect(data.profile.aboutConfig?.headingColor).toBe("#E9D5FF");
    expect(data.profile.aboutConfig?.showCornerGlows).toBe(false);
  });
});
