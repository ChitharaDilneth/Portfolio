import type { NextRequest } from "next/server";
import { handleApiError, jsonError, jsonOk } from "@/lib/api-helpers";
import { createItemHandlers } from "@/lib/crud-route";
import { dbConnect, isDatabaseConfigured, isValidObjectId } from "@/lib/mongodb";
import { projectSchema, slugify } from "@/lib/validations";
import { Project } from "@/models/Project";

export const dynamic = "force-dynamic";

const handlers = createItemHandlers({
  model: Project,
  schema: projectSchema,
  resourceName: "project",
  transformInput: (data) => ({
    ...data,
    slug: data.slug && data.slug.length > 0 ? data.slug : slugify(data.title),
  }),
});

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    if (!isDatabaseConfigured()) {
      return jsonError("Database not configured", 503);
    }
    await dbConnect();
    const query = isValidObjectId(id) ? { $or: [{ _id: id }, { slug: id }] } : { slug: id };
    const project = await Project.findOne(query).lean();
    if (!project) {
      return jsonError("Project not found", 404);
    }
    return jsonOk(project);
  } catch (error) {
    return handleApiError(error, "Failed to load project");
  }
}

export const { PUT, DELETE } = handlers;
