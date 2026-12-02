import type { NextRequest } from "next/server";
import { z } from "zod";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
} from "@/lib/api-helpers";
import { isValidObjectId } from "@/lib/mongodb";
import { Message } from "@/models/Message";

const patchMessageSchema = z.object({
  isRead: z.boolean(),
});

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdminApi("messages");
  if (response) return response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid message ID", 400);
    }

    const body = await request.json();
    const { isRead } = patchMessageSchema.parse(body);

    const updated = await Message.findByIdAndUpdate(
      id,
      { $set: { isRead } },
      { returnDocument: "after" }
    ).lean();

    if (!updated) {
      return jsonError("Message not found", 404);
    }

    return jsonOk(updated);
  } catch (error) {
    return handleApiError(error, "Failed to update message status");
  }
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { response } = await requireAdminApi("messages");
  if (response) return response;

  try {
    const { id } = await context.params;
    if (!isValidObjectId(id)) {
      return jsonError("Invalid message ID", 400);
    }

    const deleted = await Message.findByIdAndDelete(id).lean();
    if (!deleted) {
      return jsonError("Message not found", 404);
    }

    return jsonOk({ deleted: true, id });
  } catch (error) {
    return handleApiError(error, "Failed to delete message");
  }
}
