import bcrypt from "bcryptjs";
import type { NextAuthOptions, Session } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import {
  assertProductionSecret,
  getAuthSecret,
  resolveConfiguredAuthSecret,
} from "@/lib/auth-secret";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { checkRateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validations";
import { Admin } from "@/models/Admin";
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  type AdminPermission,
  type AdminRole,
} from "@/types/portfolio";

export const authOptions: NextAuthOptions = {
  secret: getAuthSecret(),
  session: {
    strategy: "jwt",
    maxAge: 60 * 60 * 24, // 24 hours
  },
  pages: {
    signIn: "/admin/login",
  },
  providers: [
    CredentialsProvider({
      name: "Admin Credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        assertProductionSecret();
        const parsed = loginSchema.safeParse(credentials);
        if (!parsed.success) {
          throw new Error("Invalid email or password format.");
        }

        const { email, password } = parsed.data;

        const rateLimit = checkRateLimit("admin-login", email, 10, 15 * 60 * 1000);
        if (!rateLimit.allowed) {
          throw new Error(
            `Too many login attempts. Please try again in ${rateLimit.retryAfterSeconds} seconds.`
          );
        }

        if (!isDatabaseConfigured()) {
          throw new Error(
            "Database connection is not configured. Missing or invalid MONGODB_URI environment variable."
          );
        }

        await dbConnect();

        let admin = await Admin.findOne({ email }).select("+passwordHash");

        // Bootstrap first superadmin from env variables only if no admin accounts exist yet
        if (!admin) {
          const adminCount = await Admin.countDocuments();
          const envEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
          const envPassword = process.env.ADMIN_PASSWORD;
          const envName = process.env.ADMIN_NAME?.trim() || "Portfolio Administrator";

          if (adminCount === 0 && envEmail && envPassword && email === envEmail) {
            const matchesEnv = password === envPassword;
            if (matchesEnv) {
              const passwordHash = await bcrypt.hash(envPassword, 12);
              admin = await Admin.create({
                name: envName,
                email: envEmail,
                passwordHash,
                role: "superadmin",
                permissions: [...ADMIN_PERMISSIONS],
                lastLoginAt: new Date(),
              });
            }
          }
        }

        if (!admin || !admin.passwordHash) {
          throw new Error("Invalid email or password.");
        }

        const isValid = await bcrypt.compare(password, admin.passwordHash);
        if (!isValid) {
          throw new Error("Invalid email or password.");
        }

        await Admin.updateOne({ _id: admin._id }, { $set: { lastLoginAt: new Date() } });

        const resolvedPermissions: AdminPermission[] =
          Array.isArray(admin.permissions) && admin.permissions.length > 0
            ? admin.permissions
            : [...ADMIN_PERMISSIONS];

        return {
          id: admin._id.toString(),
          name: admin.name,
          email: admin.email,
          role: admin.role,
          permissions: resolvedPermissions,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
        token.permissions = user.permissions;
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id;
        session.user.role = token.role;
        session.user.permissions =
          token.permissions ?? [...ADMIN_PERMISSIONS];
      }
      return session;
    },
  },
};

export function isValidAdminRole(role?: string | null): role is AdminRole {
  return Boolean(role && (ADMIN_ROLES as readonly string[]).includes(role));
}

export function hasAdminPermission(
  session: Session | null,
  required?: AdminPermission
): boolean {
  if (!session?.user || !isValidAdminRole(session.user.role)) {
    return false;
  }
  if (!required) return true;
  if (session.user.role === "superadmin" || session.user.role === "admin") {
    return true;
  }
  return Array.isArray(session.user.permissions)
    ? session.user.permissions.includes(required)
    : false;
}

export async function getAdminSession(): Promise<Session | null> {
  if (process.env.NODE_ENV === "production" && !resolveConfiguredAuthSecret()) {
    return null;
  }
  const session = await getServerSession(authOptions);
  if (!session?.user || !isValidAdminRole(session.user.role)) {
    return null;
  }
  return session;
}
