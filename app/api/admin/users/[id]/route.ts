import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { isValidObjectId } from "@/lib/mongodb";
import { adminUserUpdateSchema } from "@/lib/validations";
import { Admin } from "@/models/Admin";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdminApi("security");
  if (response || !session) return response!;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid admin user ID.", 400);
    }

    const body = await request.json();
    const parsed = adminUserUpdateSchema.parse(body);

    if (id === session.user.id && parsed.role === "editor") {
      return jsonError("You cannot demote your own active administrator role.", 400);
    }

    const updated = await Admin.findByIdAndUpdate(
      id,
      { $set: parsed },
      { returnDocument: "after", runValidators: true }
    )
      .select("-passwordHash")
      .lean();

    if (!updated) {
      return jsonError("Admin user not found.", 404);
    }

    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "Failed to update admin user");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { session, response } = await requireAdminApi("security");
  if (response || !session) return response!;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid admin user ID.", 400);
    }

    if (id === session.user.id) {
      return jsonError("You cannot delete your own active account.", 400);
    }

    const totalAdmins = await Admin.countDocuments();
    if (totalAdmins <= 1) {
      return jsonError("Cannot delete the last remaining admin account.", 400);
    }

    const deleted = await Admin.findByIdAndDelete(id).lean();
    if (!deleted) {
      return jsonError("Admin user not found.", 404);
    }

    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "Failed to delete admin user");
  }
}
