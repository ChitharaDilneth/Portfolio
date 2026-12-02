import bcrypt from "bcryptjs";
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

import { PUT as putPassword } from "@/app/api/admin/password/route";
import { GET as getAdminUsers, POST as postAdminUser } from "@/app/api/admin/users/route";
import { PUT as putReorder } from "@/app/api/reorder/route";
import { GET as getSettings, PUT as putSettings } from "@/app/api/settings/route";
import { POST as postSkill } from "@/app/api/skills/route";
import { DEFAULT_SITE_SETTINGS } from "@/lib/default-data";
import { getPortfolioData } from "@/lib/portfolio-data";
import { Admin } from "@/models/Admin";
import { Education } from "@/models/Education";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";

let mongod: MongoMemoryServer;
let superAdminId: string;
let editorId: string;

function makeReq(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

describe("Portfolio CMS Modules (Appearance, Layout, Settings, Reorder, RBAC)", () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-32-characters";
    await mongoose.connect(process.env.MONGODB_URI);

    const superAdmin = await Admin.create({
      name: "Super Admin",
      email: "super@cms.dev",
      passwordHash: await bcrypt.hash("OldPassword123!", 10),
      role: "superadmin",
      permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
    });
    superAdminId = superAdmin._id.toString();

    const editor = await Admin.create({
      name: "Content Editor",
      email: "editor@cms.dev",
      passwordHash: await bcrypt.hash("EditorPass123!", 10),
      role: "editor",
      permissions: ["content"],
    });
    editorId = editor._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    mockSession = {
      user: {
        id: superAdminId,
        email: "super@cms.dev",
        name: "Super Admin",
        role: "superadmin",
        permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
      },
    };
    await Promise.all([
      SiteSettings.deleteMany({}),
      Education.deleteMany({}),
      Skill.deleteMany({}),
    ]);
  });

  it("supports draft preview before publishing and updates live public data immediately on publish", async () => {
    const draftPayload = {
      ...DEFAULT_SITE_SETTINGS,
      appearance: {
        ...DEFAULT_SITE_SETTINGS.appearance,
        accentColor: "#6D28D9",
        fontFamily: "space-grotesk" as const,
      },
      sections: DEFAULT_SITE_SETTINGS.sections.map((s) =>
        s.key === "about"
          ? { ...s, backgroundColor: "#2A2A30" }
          : s.key === "skills"
            ? { ...s, backgroundColor: "#16161A" }
            : s
      ),
      seo: {
        ...DEFAULT_SITE_SETTINGS.seo,
        siteTitle: "Chithu AI Portfolio",
      },
    };

    const draftRes = await putSettings(
      makeReq("http://localhost/api/settings", "PUT", {
        action: "save_draft",
        data: draftPayload,
      })
    );
    expect(draftRes.status).toBe(200);

    // Public view still sees default published accentColor
    const publicBefore = await getPortfolioData();
    expect(publicBefore.settings.appearance.accentColor).toBe("#3F3F46");

    // Admin preview sees draft changes
    const previewData = await getPortfolioData({ includeDraftPreview: true });
    expect(previewData.isPreviewMode).toBe(true);
    expect(previewData.settings.appearance.accentColor).toBe("#6D28D9");
    expect(previewData.settings.appearance.fontFamily).toBe("space-grotesk");

    // Publish live
    const pubRes = await putSettings(
      makeReq("http://localhost/api/settings", "PUT", { action: "publish" })
    );
    expect(pubRes.status).toBe(200);

    // Public view immediately reflects published changes
    const publicAfter = await getPortfolioData();
    expect(publicAfter.settings.appearance.accentColor).toBe("#6D28D9");
    expect(publicAfter.settings.seo.siteTitle).toBe("Chithu AI Portfolio");
    expect(
      publicAfter.settings.sections.find((s) => s.key === "about")?.backgroundColor
    ).toBe("#2A2A30");
    expect(
      publicAfter.settings.sections.find((s) => s.key === "skills")?.backgroundColor
    ).toBe("#16161A");

    const publicApiSettings = await (
      await getSettings(makeReq("http://localhost/api/settings", "GET"))
    ).json();
    expect(publicApiSettings.data.seo.siteTitle).toBe("Chithu AI Portfolio");
  });

  it("persists bulk reordering and respects skill public visibility", async () => {
    const edu1 = await Education.create({
      institution: "First University",
      degree: "BSc AI",
      startDate: "2023",
      endDate: "2027",
      status: "Current",
      order: 0,
    });
    const edu2 = await Education.create({
      institution: "Second Institute",
      degree: "Diploma in ML",
      startDate: "2022",
      endDate: "2023",
      status: "Completed",
      order: 1,
    });

    const reorderRes = await putReorder(
      makeReq("http://localhost/api/reorder", "PUT", {
        collection: "education",
        orderedIds: [edu2._id.toString(), edu1._id.toString()],
      })
    );
    expect(reorderRes.status).toBe(200);

    // Create one visible skill and one hidden skill
    await postSkill(
      makeReq("http://localhost/api/skills", "POST", {
        name: "PyTorch",
        category: "Other Technical Skills",
        iconKey: "cpu",
        isVisible: true,
      })
    );
    await postSkill(
      makeReq("http://localhost/api/skills", "POST", {
        name: "Internal Draft Skill",
        category: "Other Technical Skills",
        iconKey: "code",
        isVisible: false,
      })
    );

    const publicData = await getPortfolioData();
    expect(publicData.education[0].institution).toBe("Second Institute");
    expect(publicData.skills.map((s) => s.name)).toEqual(["PyTorch"]);
  });

  it("enforces role-based permissions and supports secure password changes", async () => {
    // Editor without 'security' or 'appearance' gets 403
    mockSession = {
      user: {
        id: editorId,
        email: "editor@cms.dev",
        name: "Content Editor",
        role: "editor",
        permissions: ["content"],
      },
    };

    const forbiddenUsers = await getAdminUsers();
    expect(forbiddenUsers.status).toBe(403);

    const forbiddenSettings = await putSettings(
      makeReq("http://localhost/api/settings", "PUT", { action: "publish" })
    );
    expect(forbiddenSettings.status).toBe(403);

    // Editor WITH 'content' permission can create skill
    const allowedSkill = await postSkill(
      makeReq("http://localhost/api/skills", "POST", {
        name: "TensorFlow",
        category: "Other Technical Skills",
        iconKey: "code",
        isVisible: true,
      })
    );
    expect(allowedSkill.status).toBe(201);

    // Switch back to superadmin to add a new editor and change own password
    mockSession = {
      user: {
        id: superAdminId,
        email: "super@cms.dev",
        name: "Super Admin",
        role: "superadmin",
        permissions: ["profile", "content", "appearance", "layout", "settings", "messages", "security"],
      },
    };

    const addUserRes = await postAdminUser(
      makeReq("http://localhost/api/admin/users", "POST", {
        name: "New Reviewer",
        email: "reviewer@cms.dev",
        password: "ReviewerPass123!",
        role: "editor",
        permissions: ["messages"],
      })
    );
    expect(addUserRes.status).toBe(201);

    const wrongPw = await putPassword(
      makeReq("http://localhost/api/admin/password", "PUT", {
        currentPassword: "WrongCurrentPassword",
        newPassword: "NewStrongPassword123!",
        confirmPassword: "NewStrongPassword123!",
      })
    );
    expect(wrongPw.status).toBe(400);

    const okPw = await putPassword(
      makeReq("http://localhost/api/admin/password", "PUT", {
        currentPassword: "OldPassword123!",
        newPassword: "NewStrongPassword123!",
        confirmPassword: "NewStrongPassword123!",
      })
    );
    expect(okPw.status).toBe(200);

    const updatedAdmin = await Admin.findById(superAdminId).select("+passwordHash");
    expect(await bcrypt.compare("NewStrongPassword123!", updatedAdmin!.passwordHash)).toBe(true);
  });
});
