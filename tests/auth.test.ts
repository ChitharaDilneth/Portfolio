import bcrypt from "bcryptjs";
import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { authOptions } from "@/lib/auth";
import { isDatabaseConfigured } from "@/lib/mongodb";
import { Admin } from "@/models/Admin";
import { ADMIN_PERMISSIONS, type AdminPermission, type AdminRole } from "@/types/portfolio";

let mongod: MongoMemoryServer;

describe("NextAuth Credentials Authentication & Admin Model Security", () => {
  beforeAll(async () => {
    mongod = await MongoMemoryServer.create();
    process.env.MONGODB_URI = mongod.getUri();
    process.env.NEXTAUTH_SECRET = "test-secret-with-more-than-32-characters";
    await mongoose.connect(process.env.MONGODB_URI);
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongod.stop();
  });

  it("hashes passwords with bcrypt, enforces unique admin email, authenticates valid admin, rejects wrong password, and rate-limits brute force", async () => {
    const passwordPlain = "SuperSecureAdmin#2026";
    const passwordHash = await bcrypt.hash(passwordPlain, 10);

    const created = await Admin.create({
      name: "Primary Admin",
      email: "owner@portfolio.dev",
      passwordHash,
      role: "admin",
    });

    // Unique email constraint check
    await expect(
      Admin.create({
        name: "Duplicate Admin",
        email: "owner@portfolio.dev",
        passwordHash,
        role: "admin",
      })
    ).rejects.toThrow();

    // Ensure passwordHash is excluded by default select
    const queried = await Admin.findById(created._id).lean();
    expect(queried?.passwordHash).toBeUndefined();

    const credentialsProvider = authOptions.providers[0] as unknown as {
      options: {
        authorize: (creds: Record<string, string>) => Promise<{
          id: string;
          name: string;
          email: string;
          role: AdminRole;
          permissions: AdminPermission[];
        } | null>;
      };
    };

    // Valid login succeeds
    const user = await credentialsProvider.options.authorize({
      email: "owner@portfolio.dev",
      password: passwordPlain,
    });
    expect(user).toMatchObject({
      id: created._id.toString(),
      email: "owner@portfolio.dev",
      role: "admin",
    });

    // JWT and session callbacks preserve id & role
    const token = await authOptions.callbacks!.jwt!({
      token: {
        sub: user!.id,
        id: "",
        role: "admin",
        permissions: [...ADMIN_PERMISSIONS],
      },
      user: user!,
      account: null,
    });
    expect(token.id).toBe(created._id.toString());
    expect(token.role).toBe("admin");

    const session = await authOptions.callbacks!.session!({
      session: {
        user: {
          id: "",
          name: user!.name,
          email: user!.email,
          role: "admin",
          permissions: [...ADMIN_PERMISSIONS],
        },
        expires: new Date(Date.now() + 3600_000).toISOString(),
      },
      token,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    } as any);
    expect(session.user).toMatchObject({
      id: created._id.toString(),
      role: "admin",
    });

    // Wrong password rejects
    await expect(
      credentialsProvider.options.authorize({
        email: "owner@portfolio.dev",
        password: "WrongPassword123",
      })
    ).rejects.toThrow("Invalid email or password.");

    // Rate limit blocks after 10 total attempts for same email
    for (let i = 0; i < 8; i++) {
      await expect(
        credentialsProvider.options.authorize({
          email: "owner@portfolio.dev",
          password: "WrongPassword123",
        })
      ).rejects.toThrow();
    }
    await expect(
      credentialsProvider.options.authorize({
        email: "owner@portfolio.dev",
        password: passwordPlain,
      })
    ).rejects.toThrow(/Too many login attempts/i);
  });

  it("validates MONGODB_URI cleanly and throws clear error when MONGODB_URI is missing", async () => {
    const prevUri = process.env.MONGODB_URI;
    try {
      delete process.env.MONGODB_URI;
      expect(isDatabaseConfigured()).toBe(false);

      process.env.MONGODB_URI = '  "mongodb+srv://user:pass@cluster.mongodb.net/portfolio"  ';
      expect(isDatabaseConfigured()).toBe(true);

      delete process.env.MONGODB_URI;
      const credentialsProvider = authOptions.providers[0] as unknown as {
        options: {
          authorize: (creds: Record<string, string>) => Promise<unknown>;
        };
      };
      await expect(
        credentialsProvider.options.authorize({
          email: "missing-db@portfolio.dev",
          password: "SomePassword123!",
        })
      ).rejects.toThrow(/Missing or invalid MONGODB_URI environment variable/i);
    } finally {
      if (prevUri !== undefined) process.env.MONGODB_URI = prevUri;
      else delete process.env.MONGODB_URI;
    }
  });
});
