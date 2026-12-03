import { revalidatePath, revalidateTag } from "next/cache";
import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { getAdminSession, hasAdminPermission } from "@/lib/auth";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import type { AdminPermission } from "@/types/portfolio";

export function jsonOk<T>(data: T, status = 200) {
  return NextResponse.json(
    { success: true, data },
    {
      status,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    }
  );
}

export function jsonError(message: string, status = 400, details?: unknown) {
  return NextResponse.json(
    {
      success: false,
      error: message,
      ...(details !== undefined ? { details } : {}),
    },
    { status }
  );
}

export async function requireAdminApi(requiredPermission?: AdminPermission) {
  const session = await getAdminSession();
  if (!session) {
    return {
      session: null,
      response: jsonError("Unauthorized. Administrator authentication required.", 401),
    };
  }
  if (!hasAdminPermission(session, requiredPermission)) {
    return {
      session: null,
      response: jsonError(
        `Forbidden. Missing "${requiredPermission}" permission.`,
        403
      ),
    };
  }
  if (!isDatabaseConfigured()) {
    return {
      session: null,
      response: jsonError("Database is not configured. Set MONGODB_URI first.", 503),
    };
  }
  await dbConnect();
  return { session, response: null };
}

export function handleApiError(error: unknown, fallbackMessage = "Internal server error") {
  if (error instanceof ZodError) {
    return jsonError("Validation failed", 400, error.flatten().fieldErrors);
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code: number }).code === 11000
  ) {
    return jsonError("A record with this unique value already exists.", 409);
  }
  if (error instanceof Error) {
    console.error("[API Error]", error.message);
    return jsonError(
      process.env.NODE_ENV === "production" ? fallbackMessage : error.message,
      500
    );
  }
  return jsonError(fallbackMessage, 500);
}

export function revalidatePortfolioPaths() {
  try {
    revalidateTag("portfolio", "max");
  } catch {
    // Ignore outside request/Next cache context (e.g. unit tests or CLI scripts)
  }
  const paths = [
    "/",
    "/about",
    "/education",
    "/skills",
    "/projects",
    "/certificates",
    "/contact",
  ];
  try {
    revalidatePath("/", "layout");
    revalidatePath("/projects/[slug]", "page");
    for (const path of paths) {
      revalidatePath(path);
    }
  } catch {
    // Ignore outside request/Next cache context (e.g. unit tests or CLI scripts)
  }
}
