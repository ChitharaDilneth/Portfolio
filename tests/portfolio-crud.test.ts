import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";

let mockSession: { user: { id: string; email: string; name: string; role: "admin" } } | null = null;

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

import { GET as getStats } from "@/app/api/admin/stats/route";
import { GET as getCerts, POST as postCert } from "@/app/api/certificates/route";
import { DELETE as deleteEdu, PUT as putEdu } from "@/app/api/education/[id]/route";
import { GET as getEdu, POST as postEdu } from "@/app/api/education/route";
import { GET as getExp, POST as postExp } from "@/app/api/experience/route";
import { DELETE as deleteMsg, PATCH as patchMsg } from "@/app/api/messages/[id]/route";
import { GET as getMessages, POST as postMessage } from "@/app/api/messages/route";
import { GET as getProfile, PUT as putProfile } from "@/app/api/profile/route";
import { GET as getProjectById, PUT as putProject, DELETE as deleteProject } from "@/app/api/projects/[id]/route";
import { GET as getProjects, POST as postProject } from "@/app/api/projects/route";
import { GET as getSkills, POST as postSkill } from "@/app/api/skills/route";
import { GET as getSocials, POST as postSocial } from "@/app/api/social-links/route";
import { DEFAULT_PROFILE } from "@/lib/default-data";
import { Admin } from "@/models/Admin";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { Message } from "@/models/Message";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { Skill } from "@/models/Skill";
import { SocialLink } from "@/models/SocialLink";

let mongod: MongoMemoryServer;
let adminId: string;

function makeJsonReq(url: string, method: string, body?: unknown) {
  return new NextRequest(url, {
    method,
    headers: { "Content-Type": "application/json", "x-forwarded-for": "127.0.0.1" },
    ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
  });
}

describe("Portfolio Full-Stack API & MongoDB CRUD Integration", () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-32-characters";

    await mongoose.connect(process.env.MONGODB_URI);
    const admin = await Admin.create({
      name: "Test Admin",
      email: "admin@test.dev",
      passwordHash: await bcrypt.hash("StrongPass123!", 10),
      role: "admin",
    });
    adminId = admin._id.toString();
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  beforeEach(async () => {
    mockSession = null;
    await Promise.all([
      Profile.deleteMany({}),
      Education.deleteMany({}),
      Skill.deleteMany({}),
      Project.deleteMany({}),
      Certificate.deleteMany({}),
      Experience.deleteMany({}),
      Message.deleteMany({}),
      SocialLink.deleteMany({}),
    ]);
  });

  it("blocks unauthenticated callers from admin-only endpoints", async () => {
    const res1 = await postSkill(
      makeJsonReq("http://localhost/api/skills", "POST", {
        name: "TypeScript",
        category: "Programming Languages",
        iconKey: "typescript",
      })
    );
    expect(res1.status).toBe(401);

    const res2 = await getMessages();
    expect(res2.status).toBe(401);

    const res3 = await getStats();
    expect(res3.status).toBe(401);
  });

  it("handles full Profile, Education, Skill, Project, Certificate, Experience, and SocialLink CRUD when authenticated", async () => {
    mockSession = {
      user: { id: adminId, email: "admin@test.dev", name: "Test Admin", role: "admin" },
    };

    // Profile PUT & GET
    const profPut = await putProfile(
      makeJsonReq("http://localhost/api/profile", "PUT", {
        ...DEFAULT_PROFILE,
        fullName: "Chithu Perera",
        initials: "CP",
        aboutHeading: "Who I Am",
        aboutShowExtendedDetails: true,
        focusAreasCard: {
          ...DEFAULT_PROFILE.focusAreasCard,
          iconKey: "brain-circuit",
        },
      })
    );
    expect(profPut.status).toBe(200);
    const profGet = await getProfile();
    const profJson = await profGet.json();
    expect(profJson.data.fullName).toBe("Chithu Perera");
    expect(profJson.data.aboutHeading).toBe("Who I Am");
    expect(profJson.data.aboutShowExtendedDetails).toBe(true);
    expect(profJson.data.focusAreasCard.iconKey).toBe("brain-circuit");

    // Education POST -> PUT -> GET -> DELETE
    const eduPost = await postEdu(
      makeJsonReq("http://localhost/api/education", "POST", {
        institution: "Test University",
        degree: "BSc Computer Science",
        startDate: "2023",
        endDate: "2027",
        status: "Current",
        achievements: ["Dean's List"],
      })
    );
    expect(eduPost.status).toBe(201);
    const eduId = (await eduPost.json()).data._id as string;

    const eduPut = await putEdu(
      makeJsonReq(`http://localhost/api/education/${eduId}`, "PUT", {
        institution: "Test University",
        degree: "BSc (Hons) Computer Science",
        startDate: "2023",
        endDate: "2027",
        status: "Current",
        achievements: ["Dean's List", "Hackathon Winner"],
      }),
      { params: Promise.resolve({ id: eduId }) }
    );
    expect(eduPut.status).toBe(200);

    const eduList = await (await getEdu(makeJsonReq("http://localhost/api/education", "GET"))).json();
    expect(eduList.data).toHaveLength(1);
    expect(eduList.data[0].degree).toBe("BSc (Hons) Computer Science");

    const eduDel = await deleteEdu(
      makeJsonReq(`http://localhost/api/education/${eduId}`, "DELETE"),
      { params: Promise.resolve({ id: eduId }) }
    );
    expect(eduDel.status).toBe(200);

    // Skill POST & GET
    const skillPost = await postSkill(
      makeJsonReq("http://localhost/api/skills", "POST", {
        name: "Next.js",
        category: "Frontend Development",
        iconKey: "nextjs",
        order: 1,
      })
    );
    expect(skillPost.status).toBe(201);
    const skillsList = await (await getSkills(makeJsonReq("http://localhost/api/skills", "GET"))).json();
    expect(skillsList.data).toHaveLength(1);

    // Project POST -> GET by slug -> PUT -> DELETE
    const projPost = await postProject(
      makeJsonReq("http://localhost/api/projects", "POST", {
        title: "Cloud Telemetry Portal",
        summary: "Real-time cloud API uptime and latency tracker.",
        description: "Full description covering architecture, indexing, and deployment.",
        thumbnailUrl: "/images/project-placeholder.svg",
        technologies: ["Next.js", "TypeScript", "MongoDB"],
        category: "Full-Stack Web",
        completionDate: "2026-09",
        featured: true,
        highlights: ["Zero-downtime deployment"],
      })
    );
    expect(projPost.status).toBe(201);
    const projData = (await projPost.json()).data;
    expect(projData.slug).toBe("cloud-telemetry-portal");

    const projFiltered = await (
      await getProjects(makeJsonReq("http://localhost/api/projects?category=Full-Stack%20Web&featured=true", "GET"))
    ).json();
    expect(projFiltered.data).toHaveLength(1);

    const projBySlug = await getProjectById(
      makeJsonReq("http://localhost/api/projects/cloud-telemetry-portal", "GET"),
      { params: Promise.resolve({ id: "cloud-telemetry-portal" }) }
    );
    expect(projBySlug.status).toBe(200);

    const projPut = await putProject(
      makeJsonReq(`http://localhost/api/projects/${projData._id}`, "PUT", {
        title: "Cloud Telemetry Portal v2",
        summary: "Updated real-time cloud API uptime tracker.",
        description: "Full updated description covering architecture, indexing, and deployment.",
        thumbnailUrl: "/images/project-placeholder.svg",
        technologies: ["Next.js", "TypeScript", "MongoDB"],
        category: "Full-Stack Web",
        completionDate: "2026-10",
        featured: false,
      }),
      { params: Promise.resolve({ id: projData._id }) }
    );
    expect(projPut.status).toBe(200);

    const projDel = await deleteProject(
      makeJsonReq(`http://localhost/api/projects/${projData._id}`, "DELETE"),
      { params: Promise.resolve({ id: projData._id }) }
    );
    expect(projDel.status).toBe(200);

    // Certificate, Experience, SocialLink POST & GET
    const certPost = await postCert(
      makeJsonReq("http://localhost/api/certificates", "POST", {
        name: "AWS Cloud Practitioner",
        issuingOrganization: "Amazon Web Services",
        issueDate: "2026-07",
        fileUrl: "/images/certificate-placeholder.svg",
        fileType: "image",
      })
    );
    expect(certPost.status).toBe(201);
    expect((await (await getCerts(makeJsonReq("http://localhost/api/certificates", "GET"))).json()).data).toHaveLength(1);

    const expPost = await postExp(
      makeJsonReq("http://localhost/api/experience", "POST", {
        title: "Software Engineering Intern",
        organization: "Acme Systems",
        type: "Internship",
        startDate: "2026-05",
        endDate: "2026-08",
        isCurrent: false,
        description: "Built RESTful APIs and React dashboards in TypeScript.",
        highlights: ["Reduced query latency by 35%"],
      })
    );
    expect(expPost.status).toBe(201);
    expect((await (await getExp(makeJsonReq("http://localhost/api/experience", "GET"))).json()).data).toHaveLength(1);

    const socPost = await postSocial(
      makeJsonReq("http://localhost/api/social-links", "POST", {
        platform: "GitHub",
        label: "github.com/chithu",
        url: "https://github.com",
        iconKey: "github",
      })
    );
    expect(socPost.status).toBe(201);
    expect((await (await getSocials(makeJsonReq("http://localhost/api/social-links", "GET"))).json()).data).toHaveLength(1);

    // Dashboard stats check
    const statsJson = await (await getStats()).json();
    expect(statsJson.data.skillsCount).toBe(1);
    expect(statsJson.data.certificatesCount).toBe(1);
    expect(statsJson.data.experienceCount).toBe(1);
  });

  it("validates public contact form submissions, blocks spam, and allows admin read/delete", async () => {
    // Reject honeypot spam
    const spamRes = await postMessage(
      makeJsonReq("http://localhost/api/messages", "POST", {
        fullName: "Bot User",
        email: "bot@spam.com",
        subject: "Spam offer",
        message: "Buy cheap links right now please!",
        website: "http://spam.com",
        submittedAt: Date.now() - 5000,
      })
    );
    expect(spamRes.status).toBe(400);

    // Reject instant submission (< 1.5s)
    const fastRes = await postMessage(
      makeJsonReq("http://localhost/api/messages", "POST", {
        fullName: "Fast Bot",
        email: "fast@bot.com",
        subject: "Too fast",
        message: "This message was submitted instantaneously.",
        website: "",
        submittedAt: Date.now(),
      })
    );
    expect(fastRes.status).toBe(400);

    // Accept valid recruiter inquiry
    const okRes = await postMessage(
      makeJsonReq("http://localhost/api/messages", "POST", {
        fullName: "Sarah Recruiter",
        email: "sarah@techcorp.io",
        subject: "Graduate Software Engineer Role",
        message: "We reviewed your portfolio and would love to schedule an introductory interview.",
        website: "",
        submittedAt: Date.now() - 4000,
      })
    );
    expect(okRes.status).toBe(201);
    const msgId = (await okRes.json()).data._id as string;

    // Admin fetches, marks read, and deletes
    mockSession = {
      user: { id: adminId, email: "admin@test.dev", name: "Test Admin", role: "admin" },
    };

    const listRes = await (await getMessages()).json();
    expect(listRes.data).toHaveLength(1);
    expect(listRes.data[0].isRead).toBe(false);

    const patchRes = await patchMsg(
      makeJsonReq(`http://localhost/api/messages/${msgId}`, "PATCH", { isRead: true }),
      { params: Promise.resolve({ id: msgId }) }
    );
    expect(patchRes.status).toBe(200);
    expect((await patchRes.json()).data.isRead).toBe(true);

    const delRes = await deleteMsg(
      makeJsonReq(`http://localhost/api/messages/${msgId}`, "DELETE"),
      { params: Promise.resolve({ id: msgId }) }
    );
    expect(delRes.status).toBe(200);
  });
});
