import "next-auth";
import "next-auth/jwt";
import type { AdminPermission, AdminRole } from "@/types/portfolio";

declare module "next-auth" {
  interface User {
    id: string;
    role: AdminRole;
    permissions: AdminPermission[];
  }
  interface Session {
    user: {
      id: string;
      name?: string | null;
      email?: string | null;
      role: AdminRole;
      permissions: AdminPermission[];
    };
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: AdminRole;
    permissions: AdminPermission[];
  }
}
