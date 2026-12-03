import fs from "fs";
import mongoose from "mongoose";
import path from "path";
import { auditMediaReferences, migrateLocalMediaToCloudinary } from "../lib/media-migration";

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

async function main() {
  loadEnvLocal();
  const auditBefore = await auditMediaReferences();
  console.log("Audit before migration:", {
    cloudinaryConfigured: auditBefore.cloudinaryConfigured,
    localAssetsCount: auditBefore.localAssetsCount,
    cloudinaryAssetsCount: auditBefore.cloudinaryAssetsCount,
    brokenReferencesCount: auditBefore.brokenReferences.length,
  });

  if (auditBefore.localAssetsCount === 0 && auditBefore.brokenReferences.length === 0) {
    console.log("No local /uploads/ media or broken references to migrate.");
    await mongoose.disconnect();
    return;
  }

  const result = await migrateLocalMediaToCloudinary();
  console.log("Migration completed:", {
    migratedCount: result.migratedCount,
    reusedCount: result.reusedCount,
    updatedReferencesCount: result.updatedReferencesCount,
    skippedMissingFiles: result.skippedMissingFiles,
  });
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error("Migration error:", err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
