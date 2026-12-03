import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { resolveConfiguredAuthSecret } from "@/lib/auth-secret";
import { isCloudinaryConfigured } from "@/lib/cloudinary";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";

export const dynamic = "force-dynamic";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();
  const cloudinaryConfigured = isCloudinaryConfigured();
  const authSecretConfigured = Boolean(resolveConfiguredAuthSecret());

  if (!dbConfigured) {
    return NextResponse.json(
      {
        success: false,
        data: {
          status: "unconfigured",
          databaseConfigured: false,
          databaseConnected: false,
          cloudinaryConfigured,
          authSecretConfigured,
          message:
            "MONGODB_URI environment variable is missing or invalid. Set MONGODB_URI in .env.local (local) or Vercel Project Settings -> Environment Variables (production).",
          timestamp: new Date().toISOString(),
        },
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }

  try {
    await dbConnect();
    const db = mongoose.connection.db;
    if (!db || mongoose.connection.readyState !== 1) {
      throw new Error("Mongoose connection is not in ready state.");
    }

    await db.admin().ping();
    const databaseName = db.databaseName || "portfolio";

    return NextResponse.json(
      {
        success: true,
        data: {
          status: "ok",
          databaseConfigured: true,
          databaseConnected: true,
          cloudinaryConfigured,
          authSecretConfigured,
          databaseName,
          message: `Connected to MongoDB Atlas database "${databaseName}".`,
          timestamp: new Date().toISOString(),
        },
      },
      {
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  } catch (error) {
    const safeMessage =
      error instanceof Error ? error.message : "Failed to connect to MongoDB Atlas.";
    return NextResponse.json(
      {
        success: false,
        error: safeMessage,
        data: {
          status: "error",
          databaseConfigured: true,
          databaseConnected: false,
          cloudinaryConfigured,
          authSecretConfigured,
          message: safeMessage,
          timestamp: new Date().toISOString(),
        },
      },
      {
        status: 503,
        headers: { "Cache-Control": "no-store, max-age=0" },
      }
    );
  }
}
