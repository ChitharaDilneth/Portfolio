import bcrypt from "bcryptjs";
import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { checkRateLimit } from "@/lib/rate-limit";
import { changePasswordSchema } from "@/lib/validations";
import { Admin } from "@/models/Admin";

export async function PUT(request: NextRequest) {
  const { session, response } = await requireAdminApi();
  if (response || !session) return response!;

  const limit = checkRateLimit(
    "admin-password",
    session.user.id,
    10,
    15 * 60 * 1000
  );
  if (!limit.allowed) {
    return jsonError(
      `Too many password update attempts. Try again in ${limit.retryAfterSeconds}s.`,
      429
    );
  }

  try {
    const body = await request.json();
    const { currentPassword, newPassword } = changePasswordSchema.parse(body);

    const admin = await Admin.findById(session.user.id).select("+passwordHash");
    if (!admin || !admin.passwordHash) {
      return jsonError("Admin account not found.", 404);
    }

    const matches = await bcrypt.compare(currentPassword, admin.passwordHash);
    if (!matches) {
      return jsonError("Current password is incorrect.", 400);
    }

    admin.passwordHash = await bcrypt.hash(newPassword, 12);
    await admin.save();

    return jsonOk({ updated: true, message: "Password updated successfully." });
  } catch (error) {
    return handleApiError(error, "Failed to change password");
  }
}
