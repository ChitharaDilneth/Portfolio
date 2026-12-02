import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";

export async function GET() {
  const dbConfigured = isDatabaseConfigured();

  if (!dbConfigured) {
    return NextResponse.json(
      {
        success: false,
        data: {
          status: "unconfigured",
          databaseConfigured: false,
          databaseConnected: false,
          message:
            "MONGODB_URI is not configured in .env.local. Add your MongoDB Atlas connection string.",
          timestamp: new Date().toISOString(),
        },
      },
      { status: 503 }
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

    return NextResponse.json({
      success: true,
      data: {
        status: "ok",
        databaseConfigured: true,
        databaseConnected: true,
        databaseName,
        message: `Connected to MongoDB Atlas database "${databaseName}".`,
        timestamp: new Date().toISOString(),
      },
    });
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
          message: safeMessage,
          timestamp: new Date().toISOString(),
        },
      },
      { status: 503 }
    );
  }
}
