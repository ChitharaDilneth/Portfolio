import type { NextRequest } from "next/server";
import {
  handleApiError,
  jsonOk,
  requireAdminApi,
  revalidatePortfolioPaths,
} from "@/lib/api-helpers";
import { DEFAULT_PROFILE } from "@/lib/default-data";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { mergeProfile } from "@/lib/portfolio-data";
import { profileSchema } from "@/lib/validations";
import { Profile } from "@/models/Profile";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    if (!isDatabaseConfigured()) {
      return jsonOk(DEFAULT_PROFILE);
    }
    await dbConnect();
    const profile = await Profile.findOne().sort({ updatedAt: -1 }).lean();
    return jsonOk(profile ? mergeProfile(profile) : DEFAULT_PROFILE);
  } catch (error) {
    return handleApiError(error, "Failed to fetch profile");
  }
}

export async function PUT(request: NextRequest) {
  const { session, response } = await requireAdminApi("profile");
  if (response || !session) return response!;

  try {
    const body = await request.json();
    const parsed = profileSchema.parse(body);

    const existing = await Profile.findOne().sort({ updatedAt: -1 });
    let saved;

    if (existing) {
      saved = await Profile.findByIdAndUpdate(
        existing._id,
        { $set: { ...parsed, updatedBy: session.user.id } },
        { returnDocument: "after", runValidators: true }
      ).lean();
    } else {
      saved = await Profile.create({ ...parsed, updatedBy: session.user.id });
    }

    revalidatePortfolioPaths();
    return jsonOk(saved);
  } catch (error) {
    return handleApiError(error, "Failed to update profile");
  }
}
