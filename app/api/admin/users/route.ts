import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { adminUserCreateSchema } from "@/lib/validations";
import { Admin } from "@/models/Admin";

export const dynamic = "force-dynamic";

export async function GET() {
  const { response } = await requireAdminApi("security");
  if (response) return response;

  try {
    const users = await Admin.find()
      .select("-passwordHash")
      .sort({ createdAt: 1 })
      .lean();
    return jsonOk(users);
  } catch (error) {
    return handleApiError(error, "Failed to load admin users");
  }
}

export async function POST(request: NextRequest) {
  const { response } = await requireAdminApi("security");
  if (response) return response;

  try {
    const body = await request.json();
    const parsed = adminUserCreateSchema.parse(body);

    const passwordHash = await bcrypt.hash(parsed.password, 12);
    const created = await Admin.create({
      name: parsed.name,
      email: parsed.email,
      passwordHash,
      role: parsed.role,
      permissions: parsed.permissions,
    });

    return jsonOk(
      {
        _id: created._id.toString(),
        name: created.name,
        email: created.email,
        role: created.role,
        permissions: created.permissions,
        createdAt: created.createdAt,
      },
      201
    );
  } catch (error) {
    return handleApiError(error, "Failed to create admin user");
  }
}
