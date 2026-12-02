import type { NextRequest } from "next/server";
import { getAdminSession } from "@/lib/auth";
import { jsonError, jsonOk } from "@/lib/api-helpers";
import { validateAndUploadFile, type UploadFolder } from "@/lib/cloudinary";

const VALID_FOLDERS = new Set<UploadFolder>([
  "profile",
  "projects",
  "certificates",
  "cv",
  "icons",
  "branding",
]);

export async function POST(request: NextRequest) {
  const session = await getAdminSession();
  if (!session) {
    return jsonError("Unauthorized. Administrator authentication required.", 401);
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folderRaw = String(formData.get("folder") || "projects") as UploadFolder;

    if (!VALID_FOLDERS.has(folderRaw)) {
      return jsonError("Invalid upload folder specified.", 400);
    }

    if (!(file instanceof File)) {
      return jsonError("No file provided in form data.", 400);
    }

    const uploaded = await validateAndUploadFile(file, folderRaw);
    return jsonOk(uploaded, 201);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "File upload failed.";
    return jsonError(message, 400);
  }
}
