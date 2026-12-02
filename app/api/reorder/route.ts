import type { Model } from "mongoose";
import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonError,
  jsonOk,
  requireAdminApi,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { isValidObjectId } from "@/lib/mongodb";
import { reorderSchema } from "@/lib/validations";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { Project } from "@/models/Project";
import { Skill } from "@/models/Skill";
import { SocialLink } from "@/models/SocialLink";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const COLLECTION_MODELS: Record<string, Model<any>> = {
  education: Education,
  skills: Skill,
  projects: Project,
  certificates: Certificate,
  experience: Experience,
  socialLinks: SocialLink,
};

export async function PUT(request: NextRequest) {
  const { response } = await requireAdminApi("content");
  if (response) return response;

  try {
    const body = await request.json();
    const { collection, orderedIds } = reorderSchema.parse(body);

    const model = COLLECTION_MODELS[collection];
    if (!model) {
      return jsonError("Unsupported collection for reordering.", 400);
    }

    for (const id of orderedIds) {
      if (!isValidObjectId(id)) {
        return jsonError(`Invalid ID in reorder list: ${id}`, 400);
      }
    }

    const operations = orderedIds.map((id, index) => ({
      updateOne: {
        filter: { _id: id },
        update: { $set: { order: index } },
      },
    }));

    await model.bulkWrite(operations);
    revalidatePortfolioPaths();

    return jsonOk({ reordered: true, count: orderedIds.length });
  } catch (error) {
    return handleApiError(error, "Failed to reorder items");
  }
}
