import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { dbConnect } from "../lib/mongodb";

function loadEnvLocal() {
  for (const filename of [".env.local", ".env"]) {
    const filePath = path.join(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}

async function testConnection() {
  loadEnvLocal();

  try {
    const conn = await dbConnect();
    const db = conn.connection.db;
    if (!db) {
      throw new Error("Database handle unavailable after connect.");
    }

    await db.admin().ping();
    const collections = await db.listCollections().toArray();
    console.log(
      `SUCCESS: Connected to MongoDB Atlas database "${db.databaseName}" (${collections.length} collections currently present).`
    );

    // Verify connection caching returns the same cached Mongoose instance
    const secondConn = await dbConnect();
    console.log(
      `CACHE CHECK: Reused cached connection = ${conn === secondConn}`
    );

    await mongoose.disconnect();
    process.exit(0);
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown MongoDB connection error.";
    console.error(`ERROR: MongoDB Atlas connection failed -> ${message}`);
    process.exit(1);
  }
}

testConnection();
