import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { afterAll, afterEach, beforeAll, describe, expect, it, vi } from "vitest";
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

const { revalidatePathMock, revalidateTagMock } = vi.hoisted(() => ({
  revalidatePathMock: vi.fn(),
  revalidateTagMock: vi.fn(),
}));

vi.mock("next/cache", () => ({
  revalidatePath: revalidatePathMock,
  revalidateTag: revalidateTagMock,
}));

import { PUT as putPassword } from "@/app/api/admin/password/route";
import { GET as getHealth } from "@/app/api/health/route";
import { GET as getSyncVersion } from "@/app/api/sync-version/route";
import { revalidatePortfolioPaths } from "@/lib/api-helpers";
import { assertProductionSecret, getAuthSecret, resolveConfiguredAuthSecret } from "@/lib/auth-secret";
import { DEFAULT_PROFILE } from "@/lib/default-data";
import { isDatabaseConfigured, normalizeMongoUri } from "@/lib/mongodb";
import { getPortfolioData, getPortfolioSyncToken } from "@/lib/portfolio-data";
import { getSiteUrl } from "@/lib/site-url";
import { Admin } from "@/models/Admin";
import { Profile } from "@/models/Profile";

let mongod: MongoMemoryServer;
let mongoUri: string;

describe("Production Hardening, Sync, Health & Security", () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    mongoUri = mongod.getUri();
    process.env.MONGODB_URI = mongoUri;
    process.env.NEXTAUTH_SECRET = "prod-hardening-secret-min-32-characters";
    await mongoose.connect(mongoUri);
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllEnvs();
    process.env.MONGODB_URI = mongoUri;
    process.env.NEXTAUTH_SECRET = "prod-hardening-secret-min-32-characters";
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it("normalizes MONGODB_URI and rejects placeholders or empty values", () => {
    expect(normalizeMongoUri('  "mongodb+srv://user:pass@cluster.mongodb.net/db"  ')).toBe(
      "mongodb+srv://user:pass@cluster.mongodb.net/db"
    );
    expect(normalizeMongoUri("'mongodb://127.0.0.1:27017/portfolio'")).toBe(
      "mongodb://127.0.0.1:27017/portfolio"
    );

    process.env.MONGODB_URI = "mongodb+srv://<username>:<password>@cluster.mongodb.net/portfolio";
    expect(isDatabaseConfigured()).toBe(false);

    process.env.MONGODB_URI = "";
    expect(isDatabaseConfigured()).toBe(false);

    process.env.MONGODB_URI = mongoUri;
    expect(isDatabaseConfigured()).toBe(true);
  });

  it("resolves NEXTAUTH_SECRET or AUTH_SECRET and asserts production secret", () => {
    delete process.env.NEXTAUTH_SECRET;
    delete process.env.AUTH_SECRET;
    expect(resolveConfiguredAuthSecret()).toBeUndefined();
    expect(getAuthSecret()).toBe("dev-only-insecure-fallback-secret-change-me");

    vi.stubEnv("NODE_ENV", "production");
    expect(() => assertProductionSecret()).toThrow(/NEXTAUTH_SECRET/);

    process.env.AUTH_SECRET = "auth-secret-fallback-over-16-chars";
    expect(resolveConfiguredAuthSecret()).toBe("auth-secret-fallback-over-16-chars");
    expect(() => assertProductionSecret()).not.toThrow();

    process.env.NEXTAUTH_SECRET = "primary-nextauth-secret-over-16-chars";
    expect(resolveConfiguredAuthSecret()).toBe("primary-nextauth-secret-over-16-chars");
  });

  it("resolves canonical site URL from NEXT_PUBLIC_SITE_URL, VERCEL_PROJECT_PRODUCTION_URL, VERCEL_URL, or localhost", () => {
    delete process.env.NEXT_PUBLIC_SITE_URL;
    delete process.env.VERCEL_PROJECT_PRODUCTION_URL;
    delete process.env.VERCEL_URL;
    expect(getSiteUrl()).toBe("http://localhost:3000");

    process.env.VERCEL_URL = "portfolio-preview-123.vercel.app/";
    expect(getSiteUrl()).toBe("https://portfolio-preview-123.vercel.app");

    process.env.VERCEL_PROJECT_PRODUCTION_URL = "https://chithara.dev/";
    expect(getSiteUrl()).toBe("https://chithara.dev");

    process.env.NEXT_PUBLIC_SITE_URL = "https://custom.chithara.dev///";
    expect(getSiteUrl()).toBe("https://custom.chithara.dev");
  });

  it("invalidates both cache tags and public routes on revalidatePortfolioPaths()", () => {
    revalidatePathMock.mockClear();
    revalidateTagMock.mockClear();

    revalidatePortfolioPaths();

    expect(revalidateTagMock).toHaveBeenCalledWith("portfolio", "max");
    expect(revalidatePathMock).toHaveBeenCalledWith("/", "layout");
    expect(revalidatePathMock).toHaveBeenCalledWith("/projects/[slug]", "page");
    expect(revalidatePathMock).toHaveBeenCalledWith("/about");
    expect(revalidatePathMock).toHaveBeenCalledWith("/projects");
  });

  it("updates syncToken when MongoDB content changes and serves no-store from /api/sync-version", async () => {
    const tokenBefore = await getPortfolioSyncToken();

    await Profile.create({
      ...DEFAULT_PROFILE,
      fullName: "Sync Verified User",
      email: "sync@portfolio.dev",
    });

    const tokenAfter = await getPortfolioSyncToken();
    expect(tokenAfter).not.toBe(tokenBefore);

    const res = await getSyncVersion();
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    const json = await res.json();
    expect(json.success).toBe(true);
    expect(json.data.syncToken).toBe(tokenAfter);
  });

  it("reports accurate health status for configured and unconfigured DB with no-store headers", async () => {
    const okRes = await getHealth();
    expect(okRes.status).toBe(200);
    expect(okRes.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    const okJson = await okRes.json();
    expect(okJson.success).toBe(true);
    expect(okJson.data.status).toBe("ok");
    expect(okJson.data.databaseConfigured).toBe(true);
    expect(okJson.data.databaseConnected).toBe(true);
    expect(okJson.data.authSecretConfigured).toBe(true);

    process.env.MONGODB_URI = "";
    const unconfRes = await getHealth();
    expect(unconfRes.status).toBe(503);
    expect(unconfRes.headers.get("Cache-Control")).toBe("no-store, max-age=0");
    const unconfJson = await unconfRes.json();
    expect(unconfJson.success).toBe(false);
    expect(unconfJson.data.status).toBe("unconfigured");
  });

  it("rate limits repeated PUT /api/admin/password attempts per admin user", async () => {
    const passwordHash = await bcrypt.hash("OldPassword#2026", 10);
    const admin = await Admin.create({
      name: "Rate Limit Admin",
      email: "pw-limit@portfolio.dev",
      passwordHash,
      role: "superadmin",
      permissions: ["security"],
    });

    mockSession = {
      user: {
        id: String(admin._id),
        email: admin.email,
        name: admin.name,
        role: "superadmin",
        permissions: ["security"],
      },
    };

    for (let i = 0; i < 10; i += 1) {
      const res = await putPassword(
        new NextRequest("http://localhost:3000/api/admin/password", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentPassword: "WrongPassword#123",
            newPassword: "NewStrongPassword#2026",
          }),
        })
      );
      expect(res.status).toBe(400);
    }

    const blockedRes = await putPassword(
      new NextRequest("http://localhost:3000/api/admin/password", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentPassword: "OldPassword#2026",
          newPassword: "NewStrongPassword#2026",
        }),
      })
    );
    expect(blockedRes.status).toBe(429);
    const blockedJson = await blockedRes.json();
    expect(blockedJson.success).toBe(false);
    expect(blockedJson.error).toMatch(/Too many password update attempts/i);
  });

  it("throws a sanitized error in production instead of silently falling back to mock data when DB fails", async () => {
    vi.stubEnv("NODE_ENV", "production");
    delete process.env.NEXT_PHASE;

    await mongoose.disconnect();

    const connectSpy = vi
      .spyOn(mongoose, "connect")
      .mockRejectedValueOnce(new Error("connect ECONNREFUSED 127.0.0.1:27017"));

    try {
      await expect(getPortfolioData()).rejects.toThrow(
        "Unable to load portfolio data from MongoDB Atlas"
      );
      expect(connectSpy).toHaveBeenCalled();
    } finally {
      connectSpy.mockRestore();
      await mongoose.connect(mongoUri);
    }
  });
});
