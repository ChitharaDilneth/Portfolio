import bcrypt from "bcryptjs";
import fs from "fs";
import mongoose from "mongoose";
import path from "path";

// Load .env.local or .env if present
for (const filename of [".env.local", ".env"]) {
  const filePath = path.join(process.cwd(), filename);
  if (fs.existsSync(filePath)) {
    const lines = fs.readFileSync(filePath, "utf8").split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) continue;
      const eqIdx = trimmed.indexOf("=");
      if (eqIdx === -1) continue;
      const key = trimmed.slice(0, eqIdx).trim();
      const rawVal = trimmed.slice(eqIdx + 1).trim();
      const val = rawVal.replace(/^["']|["']$/g, "");
      if (!(key in process.env)) {
        process.env[key] = val;
      }
    }
  }
}
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
} from "../lib/default-data";
import { dbConnect } from "../lib/mongodb";
import { Admin } from "../models/Admin";
import { Certificate } from "../models/Certificate";
import { Education } from "../models/Education";
import { Profile } from "../models/Profile";
import { Project } from "../models/Project";
import { SiteSettings } from "../models/SiteSettings";
import { Skill } from "../models/Skill";
import { SocialLink } from "../models/SocialLink";
import { ADMIN_PERMISSIONS } from "../types/portfolio";

async function seed() {
  const uri = process.env.MONGODB_URI;
  if (!uri || uri.includes("<username>")) {
    console.error("ERROR: Please configure a valid MONGODB_URI in .env.local before seeding.");
    process.exit(1);
  }

  const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD;
  const adminName = process.env.ADMIN_NAME?.trim() || "Portfolio Administrator";

  if (!adminEmail || !adminPassword || adminPassword.length < 8) {
    console.error(
      "ERROR: Please set valid ADMIN_EMAIL and ADMIN_PASSWORD (8+ chars) in .env.local before seeding."
    );
    process.exit(1);
  }

  await dbConnect();
  console.log("Connected to MongoDB Atlas.");

  let admin = await Admin.findOne({ email: adminEmail });
  if (!admin) {
    const existingCount = await Admin.countDocuments();
    if (existingCount === 1) {
      const onlyAdmin = await Admin.findOne().sort({ createdAt: 1 });
      if (onlyAdmin && onlyAdmin.email === "admin@example.com" && adminEmail !== "admin@example.com") {
        const passwordHash = await bcrypt.hash(adminPassword, 12);
        onlyAdmin.name = adminName;
        onlyAdmin.email = adminEmail;
        onlyAdmin.passwordHash = passwordHash;
        onlyAdmin.role = "superadmin";
        onlyAdmin.permissions = [...ADMIN_PERMISSIONS];
        await onlyAdmin.save();
        admin = onlyAdmin;
        console.log("Updated placeholder administrator account to configured .env.local admin (bcrypt hashed, no duplicates).");
      } else {
        console.log("An administrator account already exists. Skipping duplicate creation.");
        admin = onlyAdmin;
      }
    } else if (existingCount > 1) {
      console.log("Administrator accounts already exist. Skipping duplicate creation.");
      admin = await Admin.findOne().sort({ createdAt: 1 });
    } else {
      const passwordHash = await bcrypt.hash(adminPassword, 12);
      admin = await Admin.create({
        name: adminName,
        email: adminEmail,
        passwordHash,
        role: "superadmin",
        permissions: [...ADMIN_PERMISSIONS],
      });
      console.log("Created initial administrator account (password securely hashed with bcrypt).");
    }
  } else {
    console.log("Administrator account already exists. Skipping duplicate creation.");
  }

  if (!admin) {
    throw new Error("Unable to resolve administrator record during seeding.");
  }

  if ((await Profile.countDocuments()) === 0) {
    await Profile.create({ ...DEFAULT_PROFILE, updatedBy: admin._id });
    console.log("Seeded Profile.");
  }

  const withoutId = <T extends { _id: string }>(item: T) => {
    const copy = { ...item } as Record<string, unknown>;
    delete copy._id;
    return copy;
  };

  if ((await Education.countDocuments()) === 0) {
    await Education.insertMany(
      DEFAULT_EDUCATION.map((item) => ({
        ...withoutId(item),
        createdBy: admin._id,
      }))
    );
    console.log("Seeded Education records.");
  }

  if ((await Skill.countDocuments()) === 0) {
    await Skill.insertMany(
      DEFAULT_SKILLS.map((item) => ({
        ...withoutId(item),
        createdBy: admin._id,
      }))
    );
    console.log("Seeded Technical Skills.");
  }

  if ((await Project.countDocuments()) === 0) {
    await Project.insertMany(
      DEFAULT_PROJECTS.map((item) => ({
        ...withoutId(item),
        createdBy: admin._id,
      }))
    );
    console.log("Seeded Projects.");
  }

  if ((await Certificate.countDocuments()) === 0) {
    await Certificate.insertMany(
      DEFAULT_CERTIFICATES.map((item) => ({
        ...withoutId(item),
        createdBy: admin._id,
      }))
    );
    console.log("Seeded Certificates.");
  }

  if ((await SocialLink.countDocuments()) === 0) {
    await SocialLink.insertMany(
      DEFAULT_SOCIAL_LINKS.map((item) => ({
        ...withoutId(item),
        createdBy: admin._id,
      }))
    );
    console.log("Seeded Social Links.");
  }

  if ((await SiteSettings.countDocuments()) === 0) {
    await SiteSettings.create({
      appearance: DEFAULT_SITE_SETTINGS.appearance,
      sections: DEFAULT_SITE_SETTINGS.sections,
      navigation: DEFAULT_SITE_SETTINGS.navigation,
      seo: DEFAULT_SITE_SETTINGS.seo,
      footer: DEFAULT_SITE_SETTINGS.footer,
      visibility: DEFAULT_SITE_SETTINGS.visibility,
      draft: null,
      hasUnpublishedChanges: false,
      updatedBy: admin._id,
    });
    console.log("Seeded Site Settings.");
  }

  await mongoose.disconnect();
  console.log("Seeding complete.");
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
