import fs from "fs/promises";
import os from "os";
import path from "path";
import bcrypt from "bcryptjs";
import { v2 as cloudinary } from "cloudinary";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type { AdminPermission, AdminRole } from "@/types/portfolio";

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

import { POST as postSign } from "@/app/api/cloudinary/sign/route";
import { POST as postReplaceMedia } from "@/app/api/media/[id]/replace/route";
import { GET as getMedia, POST as postMedia } from "@/app/api/media/route";
import {
  buildCloudinarySrcSet,
  getCloudinaryPreviewUrl,
  getCloudinaryThumbnailUrl,
  optimizeCloudinaryUrl,
  resolveCloudinaryFolder,
} from "@/lib/cloudinary-url";
import { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { auditMediaReferences, migrateLocalMediaToCloudinary } from "@/lib/media-migration";
import { Admin } from "@/models/Admin";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { MediaAsset } from "@/models/MediaAsset";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";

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

describe("Cloudinary CMS Integration, Signed Uploads, Folders, Replace & Optimization", () => {
  beforeAll(async () => {
    savedCloudName = process.env.CLOUDINARY_CLOUD_NAME;
    savedApiKey = process.env.CLOUDINARY_API_KEY;
    savedApiSecret = process.env.CLOUDINARY_API_SECRET;

    process.env.CLOUDINARY_CLOUD_NAME = "demo-portfolio-cloud";
    process.env.CLOUDINARY_API_KEY = "123456789012345";
    process.env.CLOUDINARY_API_SECRET = "super-secret-cloudinary-key-do-not-leak";

    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-32-characters";
    await mongoose.connect(process.env.MONGODB_URI);

    const superAdmin = await Admin.create({
      name: "Super Admin",
      email: "super-cloud@cms.dev",
      passwordHash: await bcrypt.hash("SuperPass123!", 10),
      role: "superadmin",
      permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
    });
    superAdminId = superAdmin._id.toString();

    const moderator = await Admin.create({
      name: "Messages Moderator",
      email: "mod-cloud@cms.dev",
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
    else delete process.env.CLOUDINARY_CLOUD_NAME;
    if (savedApiKey !== undefined) process.env.CLOUDINARY_API_KEY = savedApiKey;
    else delete process.env.CLOUDINARY_API_KEY;
    if (savedApiSecret !== undefined) process.env.CLOUDINARY_API_SECRET = savedApiSecret;
    else delete process.env.CLOUDINARY_API_SECRET;
  });

  beforeEach(async () => {
    mockSession = {
      user: {
        id: superAdminId,
        email: "super-cloud@cms.dev",
        name: "Super Admin",
        role: "superadmin",
        permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
      },
    };
    await Promise.all([
      MediaAsset.deleteMany({}),
      Profile.deleteMany({}),
      Education.deleteMany({}),
      Project.deleteMany({}),
      Certificate.deleteMany({}),
      Experience.deleteMany({}),
      SiteSettings.deleteMany({}),
    ]);
  });

  it("enforces admin authentication, permissions, file types, and file size limits on /api/cloudinary/sign without exposing API secret", async () => {
    // Public unauthenticated caller -> 401
    mockSession = null;
    const unauthRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "profile",
        mimeType: "image/png",
        fileSize: 1024,
      })
    );
    expect(unauthRes.status).toBe(401);

    // Editor without media upload permission -> 403
    mockSession = {
      user: {
        id: moderatorId,
        email: "mod-cloud@cms.dev",
        name: "Messages Moderator",
        role: "editor",
        permissions: ["messages"],
      },
    };
    const forbiddenRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "profile",
        mimeType: "image/png",
        fileSize: 1024,
      })
    );
    expect(forbiddenRes.status).toBe(403);

    // Restore authenticated admin
    mockSession = {
      user: {
        id: superAdminId,
        email: "super-cloud@cms.dev",
        name: "Super Admin",
        role: "superadmin",
        permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
      },
    };

    // Reject unapproved file format (SVG / EXE)
    const svgRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "projects",
        mimeType: "image/svg+xml",
        fileSize: 1024,
      })
    );
    expect(svgRes.status).toBe(400);

    // Reject PDF on image-only folder (education)
    const pdfEduRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "education",
        mimeType: "application/pdf",
        fileSize: 5000,
      })
    );
    expect(pdfEduRes.status).toBe(400);

    // Reject oversized image (> 5 MB)
    const oversizedRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "projects",
        mimeType: "image/jpeg",
        fileSize: 6 * 1024 * 1024,
      })
    );
    expect(oversizedRes.status).toBe(400);

    // Valid signed upload request for education -> portfolio/education
    const validRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "education",
        mimeType: "image/webp",
        fileSize: 200_000,
      })
    );
    expect(validRes.status).toBe(200);
    const rawText = await validRes.text();
    expect(rawText).not.toContain("super-secret-cloudinary-key-do-not-leak");

    const parsed = JSON.parse(rawText);
    expect(parsed.data.mode).toBe("cloudinary");
    expect(parsed.data.folder).toBe("portfolio/education");
    expect(parsed.data.cloudName).toBe("demo-portfolio-cloud");
    expect(parsed.data.apiKey).toBe("123456789012345");
    expect(parsed.data.resourceType).toBe("image");

    const expectedSig = cloudinary.utils.api_sign_request(
      { folder: "portfolio/education", timestamp: parsed.data.timestamp },
      "super-secret-cloudinary-key-do-not-leak"
    );
    expect(parsed.data.signature).toBe(expectedSig);
  });

  it("avoids duplicate uploads via SHA-256 fileHash deduplication and filters Media Library by Cloudinary folder", async () => {
    const hash = "a".repeat(64);
    const createdRes = await postMedia(
      makeJsonReq("http://localhost/api/media", "POST", {
        title: "SLIIT Campus Cover",
        url: "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000001/portfolio/education/sliit.webp",
        publicId: "portfolio/education/sliit",
        folder: "portfolio/education",
        category: "education",
        fileType: "image",
        resourceType: "image",
        format: "webp",
        mimeType: "image/webp",
        fileHash: hash,
        bytes: 42000,
        width: 1200,
        height: 800,
        storage: "cloudinary",
      })
    );
    expect(createdRes.status).toBe(201);

    // Requesting a signature for the exact same fileHash in portfolio/education reuses existing asset
    const dedupeRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "education",
        mimeType: "image/webp",
        fileSize: 42000,
        fileHash: hash,
      })
    );
    expect(dedupeRes.status).toBe(200);
    const dedupeJson = await dedupeRes.json();
    expect(dedupeJson.data.mode).toBe("reuse");
    expect(dedupeJson.data.asset.publicId).toBe("portfolio/education/sliit");

    // Create a second asset in portfolio/projects
    await postMedia(
      makeJsonReq("http://localhost/api/media", "POST", {
        title: "AI Agent Thumbnail",
        url: "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000002/portfolio/projects/agent.png",
        publicId: "portfolio/projects/agent",
        folder: "portfolio/projects",
        category: "projects",
        fileType: "image",
        storage: "cloudinary",
        bytes: 88000,
        width: 1600,
        height: 1000,
      })
    );

    const eduFolderRes = await getMedia(
      makeJsonReq("http://localhost/api/media?folder=portfolio/education", "GET")
    );
    expect(eduFolderRes.status).toBe(200);
    const eduItems = (await eduFolderRes.json()).data;
    expect(eduItems).toHaveLength(1);
    expect(eduItems[0].folder).toBe("portfolio/education");
  });

  it("replaces existing image assets and cascades updated Cloudinary URLs to Profile, Education, Project, and SiteSettings", async () => {
    const oldUrl =
      "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000001/portfolio/profile/old-avatar.png";
    const newUrl =
      "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000099/portfolio/profile/new-avatar.webp";

    const assetRes = await postMedia(
      makeJsonReq("http://localhost/api/media", "POST", {
        title: "Profile Portrait",
        url: oldUrl,
        publicId: "portfolio/profile/old-avatar",
        folder: "portfolio/profile",
        category: "profile",
        fileType: "image",
        storage: "cloudinary",
        bytes: 12000,
        width: 600,
        height: 600,
      })
    );
    const asset = (await assetRes.json()).data;

    await Profile.create({
      ...DEFAULT_PROFILE,
      profileImageUrl: oldUrl,
      profileImagePublicId: "portfolio/profile/old-avatar",
    });

    await Education.create({
      institution: "SLIIT",
      degree: "B.Sc. AI",
      status: "Ongoing",
      coverImageUrl: oldUrl,
      coverImagePublicId: "portfolio/profile/old-avatar",
    });

    await SiteSettings.create({
      ...DEFAULT_SITE_SETTINGS,
      appearance: {
        ...DEFAULT_SITE_SETTINGS.appearance,
        heroBackgroundImageUrl: oldUrl,
      },
    });

    const destroySpy = vi
      .spyOn(cloudinary.uploader, "destroy")
      .mockResolvedValue({ result: "ok" });

    const repRes = await postReplaceMedia(
      makeJsonReq(`http://localhost/api/media/${asset._id}/replace`, "POST", {
        url: newUrl,
        publicId: "portfolio/profile/new-avatar",
        folder: "portfolio/profile",
        fileType: "image",
        resourceType: "image",
        format: "webp",
        mimeType: "image/webp",
        bytes: 9500,
        width: 800,
        height: 800,
        storage: "cloudinary",
      }),
      { params: Promise.resolve({ id: asset._id }) }
    );

    expect(repRes.status).toBe(200);
    const repJson = await repRes.json();
    expect(repJson.data.asset.url).toBe(newUrl);
    expect(repJson.data.asset.publicId).toBe("portfolio/profile/new-avatar");
    expect(destroySpy).toHaveBeenCalledWith("portfolio/profile/old-avatar", {
      resource_type: "image",
      invalidate: true,
    });

    const updatedProfile = await Profile.findOne().lean();
    expect(updatedProfile?.profileImageUrl).toBe(newUrl);
    expect(updatedProfile?.profileImagePublicId).toBe("portfolio/profile/new-avatar");

    const updatedEdu = await Education.findOne().lean();
    expect(updatedEdu?.coverImageUrl).toBe(newUrl);

    const updatedSettings = await SiteSettings.findOne().lean();
    expect(updatedSettings?.appearance.heroBackgroundImageUrl).toBe(newUrl);

    destroySpy.mockRestore();
  });

  it("maps folders cleanly and optimizes Cloudinary URLs with f_auto, q_auto, and responsive sizes without altering local uploads", () => {
    expect(resolveCloudinaryFolder("profile")).toBe("portfolio/profile");
    expect(resolveCloudinaryFolder("hero-background")).toBe("portfolio/profile");
    expect(resolveCloudinaryFolder("education")).toBe("portfolio/education");
    expect(resolveCloudinaryFolder("certificates")).toBe("portfolio/certificates");
    expect(resolveCloudinaryFolder("projects")).toBe("portfolio/projects");
    expect(resolveCloudinaryFolder("about")).toBe("portfolio/about");
    expect(resolveCloudinaryFolder("branding")).toBe("portfolio/general");
    expect(resolveCloudinaryFolder("icons")).toBe("portfolio/general");
    expect(resolveCloudinaryFolder("other")).toBe("portfolio/general");

    const sampleCloudUrl =
      "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000001/portfolio/projects/demo.png";

    expect(optimizeCloudinaryUrl(sampleCloudUrl)).toBe(
      "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/f_auto,q_auto/v1700000001/portfolio/projects/demo.png"
    );
    expect(getCloudinaryThumbnailUrl(sampleCloudUrl, 480, 300)).toContain(
      "c_fill,g_auto,w_480,h_300,f_auto,q_auto"
    );
    expect(getCloudinaryPreviewUrl(sampleCloudUrl, 1200)).toContain(
      "c_limit,w_1200,f_auto,q_auto"
    );
    expect(buildCloudinarySrcSet(sampleCloudUrl, [320, 640])).toContain("320w");
    expect(buildCloudinarySrcSet(sampleCloudUrl, [320, 640])).toContain("640w");

    // Existing local uploads and starter SVGs remain untouched
    expect(optimizeCloudinaryUrl("/uploads/profile/avatar.png")).toBe(
      "/uploads/profile/avatar.png"
    );
    expect(optimizeCloudinaryUrl("/images/project-placeholder.svg")).toBe(
      "/images/project-placeholder.svg"
    );
    expect(buildCloudinarySrcSet("/uploads/profile/avatar.png")).toBeUndefined();
  });

  it("supports AVIF signed uploads and syncs pre-existing Cloudinary account assets via GET /api/media?sync=1 without duplicates", async () => {
    const avifSignRes = await postSign(
      makeJsonReq("http://localhost/api/cloudinary/sign", "POST", {
        folder: "experience",
        mimeType: "image/avif",
        fileSize: 95_000,
      })
    );
    expect(avifSignRes.status).toBe(200);
    const avifJson = await avifSignRes.json();
    expect(avifJson.data.folder).toBe("portfolio/general");

    const apiResourcesSpy = vi
      .spyOn(cloudinary.api, "resources")
      .mockImplementation(
        (async (opts?: { resource_type?: string }) => {
          if (opts?.resource_type === "image") {
            return {
              resources: [
                {
                  public_id: "SLIIT_campus",
                  secure_url:
                    "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000100/SLIIT_campus.png",
                  asset_folder: "portfolio/education",
                  format: "png",
                  bytes: 54000,
                  width: 800,
                  height: 600,
                },
              ],
            };
          }
          return { resources: [] };
        }) as unknown as typeof cloudinary.api.resources
      );

    const syncRes1 = await getMedia(
      makeJsonReq("http://localhost/api/media?sync=1", "GET")
    );
    expect(syncRes1.status).toBe(200);
    const syncItems1 = (await syncRes1.json()).data;
    expect(syncItems1).toHaveLength(1);
    expect(syncItems1[0].publicId).toBe("SLIIT_campus");
    expect(syncItems1[0].folder).toBe("portfolio/education");
    expect(syncItems1[0].storage).toBe("cloudinary");

    // Re-running sync must not duplicate existing Cloudinary assets
    const syncRes2 = await getMedia(
      makeJsonReq("http://localhost/api/media?sync=1", "GET")
    );
    expect(syncRes2.status).toBe(200);
    const syncItems2 = (await syncRes2.json()).data;
    expect(syncItems2).toHaveLength(1);

    apiResourcesSpy.mockRestore();
  });

  it("tracks and cascades replacement URLs on Experience cards and safely migrates local /uploads references without overwriting valid URLs", async () => {
    const tmpUploadsDir = await fs.mkdtemp(path.join(os.tmpdir(), "portfolio-uploads-"));
    try {
      await fs.mkdir(path.join(tmpUploadsDir, "profile"), { recursive: true });
      await fs.mkdir(path.join(tmpUploadsDir, "about"), { recursive: true });

      const samplePng = Buffer.from(
        "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==",
        "base64"
      );
      await fs.writeFile(path.join(tmpUploadsDir, "profile", "avatar.png"), samplePng);
      await fs.writeFile(path.join(tmpUploadsDir, "about", "campus.png"), samplePng);

      const validCloudUrl =
        "https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v1700000050/portfolio/projects/keep-me.webp";

      await Profile.create({
        ...DEFAULT_PROFILE,
        profileImageUrl: "/uploads/profile/avatar.png",
      });
      await Education.create({
        institution: "SLIIT",
        degree: "B.Sc. AI",
        status: "Ongoing",
        coverImageUrl: "/uploads/about/campus.png",
      });
      await Project.create({
        title: "Valid Cloud Project",
        slug: "valid-cloud-project",
        category: "Full-Stack",
        summary: "Existing project with a valid Cloudinary image URL that must not change.",
        description: "Detailed project description for migration preservation test.",
        thumbnailUrl: validCloudUrl,
        thumbnailPublicId: "portfolio/projects/keep-me",
        technologies: ["Next.js"],
        completionDate: "2026-05",
      });
      await Experience.create({
        title: "AI Research Intern",
        organization: "SLIIT AI Lab",
        type: "Internship",
        startDate: "2026-01",
        endDate: "2026-06",
        isCurrent: false,
        description: "Conducted applied machine learning research and web integration.",
        imageUrl: "/uploads/about/campus.png",
      });

      const auditBefore = await auditMediaReferences(tmpUploadsDir);
      expect(auditBefore.brokenReferences.length).toBeGreaterThanOrEqual(3);

      let uploadCounter = 0;
      const streamSpy = vi
        .spyOn(cloudinary.uploader, "upload_stream")
        .mockImplementation(((_opts: unknown, cb?: (err: unknown, res: unknown) => void) => {
          uploadCounter += 1;
          const idx = uploadCounter;
          return {
            end: () => {
              cb?.(undefined, {
                secure_url: `https://res.cloudinary.com/demo-portfolio-cloud/image/upload/v170000020${idx}/migrated-${idx}.png`,
                public_id: `portfolio/migrated-${idx}`,
                bytes: samplePng.length,
                width: 1,
                height: 1,
                format: "png",
              });
            },
          };
        }) as unknown as typeof cloudinary.uploader.upload_stream);

      const migration = await migrateLocalMediaToCloudinary({
        uploadedById: superAdminId,
        uploadsRootDir: tmpUploadsDir,
      });

      expect(migration.migratedCount).toBe(2);
      expect(migration.skippedMissingFiles).toHaveLength(0);

      const migratedProfile = await Profile.findOne().lean();
      expect(migratedProfile?.profileImageUrl).toContain("https://res.cloudinary.com/");

      const migratedEdu = await Education.findOne().lean();
      expect(migratedEdu?.coverImageUrl).toContain("https://res.cloudinary.com/");

      const migratedExp = await Experience.findOne().lean();
      expect(migratedExp?.imageUrl).toContain("https://res.cloudinary.com/");

      // Valid Cloudinary project thumbnail must stay intact
      const preservedProject = await Project.findOne().lean();
      expect(preservedProject?.thumbnailUrl).toBe(validCloudUrl);

      streamSpy.mockRestore();
    } finally {
      await fs.rm(tmpUploadsDir, { recursive: true, force: true });
    }
  });
});
