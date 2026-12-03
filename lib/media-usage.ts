import { dbConnect, isDatabaseConfigured } from "@/lib/mongodb";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { Skill } from "@/models/Skill";
import type { SiteConfigPayload } from "@/types/portfolio";

/** Collects every portfolio location currently referencing a URL (by URL or original base URL). */
export async function findMediaUrlUsage(targetUrl: string): Promise<Map<string, string[]>> {
  return buildAllMediaUsageMap([targetUrl]);
}

export async function buildAllMediaUsageMap(
  filterUrls?: string[]
): Promise<Map<string, string[]>> {
  const usageMap = new Map<string, string[]>();
  if (!isDatabaseConfigured()) return usageMap;

  await dbConnect();
  const [profile, education, projects, certificates, experiences, skills, settings] =
    await Promise.all([
      Profile.findOne().sort({ updatedAt: -1 }).lean(),
      Education.find().select("institution degree coverImageUrl").lean(),
      Project.find().select("title thumbnailUrl").lean(),
      Certificate.find().select("name fileUrl").lean(),
      Experience.find().select("title organization imageUrl").lean(),
      Skill.find().select("name iconUrl").lean(),
      SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
    ]);

  const filterSet = filterUrls ? new Set(filterUrls) : null;
  const addRef = (url: string | undefined, label: string) => {
    if (!url || !url.trim()) return;
    if (filterSet && !filterSet.has(url)) return;
    const list = usageMap.get(url) ?? [];
    if (!list.includes(label)) list.push(label);
    usageMap.set(url, list);
  };

  if (profile) {
    addRef(profile.profileImageUrl, "Profile Photograph");
    addRef(profile.cvUrl, "Resume / CV");
    addRef(profile.aboutConfig?.aboutImageUrl, "About Me Section Banner");
  }

  for (const edu of education) {
    const label = edu.degree?.trim() || edu.institution;
    addRef(edu.coverImageUrl, `Education Card: ${label}`);
  }
  for (const p of projects) {
    addRef(p.thumbnailUrl, `Project Thumbnail: ${p.title}`);
  }
  for (const c of certificates) {
    addRef(c.fileUrl, `Certificate: ${c.name}`);
  }
  for (const ex of experiences) {
    addRef(ex.imageUrl, `Experience: ${ex.title} @ ${ex.organization}`);
  }
  for (const s of skills) {
    addRef(s.iconUrl, `Skill Icon: ${s.name}`);
  }

  const checkSettingsConfig = (
    cfg: typeof settings | NonNullable<typeof settings>["draft"],
    prefix: string
  ) => {
    if (!cfg) return;
    addRef(cfg.appearance?.heroBackgroundImageUrl, `${prefix}Hero Background`);
    addRef(cfg.appearance?.aboutImageUrl, `${prefix}About Section Banner`);
    addRef(cfg.appearance?.backgroundOptions?.imageUrl, `${prefix}Global Background Image`);
    addRef(cfg.seo?.ogImageUrl, `${prefix}SEO OG Image`);
    addRef(cfg.seo?.logoUrl, `${prefix}Brand Logo`);
    addRef(cfg.seo?.faviconUrl, `${prefix}Site Favicon`);
    for (const sec of cfg.sections ?? []) {
      addRef(sec.backgroundImageUrl, `${prefix}Section (${sec.key}) Background`);
    }
  };

  if (settings) {
    checkSettingsConfig(settings, "");
    if (settings.draft) {
      checkSettingsConfig(settings.draft, "Draft · ");
    }
  }

  return usageMap;
}

/**
 * Replaces references to an old media URL/publicId across all portfolio MongoDB
 * documents when an image is replaced in the Media Library.
 */
export async function replaceMediaReferencesInPortfolio(options: {
  oldUrls: string[];
  newUrl: string;
  newPublicId: string;
  newFileType?: "image" | "pdf";
}): Promise<string[]> {
  if (!isDatabaseConfigured()) return [];
  const targets = new Set(options.oldUrls.filter(Boolean));
  if (targets.size === 0) return [];

  await dbConnect();
  const updatedRefs: string[] = [];
  const targetArr = Array.from(targets);

  // 1. Profile
  const profiles = await Profile.find({
    $or: [
      { profileImageUrl: { $in: targetArr } },
      { cvUrl: { $in: targetArr } },
      { "aboutConfig.aboutImageUrl": { $in: targetArr } },
    ],
  });
  for (const prof of profiles) {
    let changed = false;
    if (targets.has(prof.profileImageUrl)) {
      prof.profileImageUrl = options.newUrl;
      prof.profileImagePublicId = options.newPublicId;
      prof.profileImageTransform = undefined;
      updatedRefs.push("Profile Photograph");
      changed = true;
    }
    if (prof.cvUrl && targets.has(prof.cvUrl)) {
      prof.cvUrl = options.newUrl;
      updatedRefs.push("Resume / CV");
      changed = true;
    }
    if (prof.aboutConfig?.aboutImageUrl && targets.has(prof.aboutConfig.aboutImageUrl)) {
      prof.aboutConfig = {
        ...prof.aboutConfig,
        aboutImageUrl: options.newUrl,
        aboutImagePublicId: options.newPublicId,
      };
      prof.markModified("aboutConfig");
      updatedRefs.push("About Me Banner");
      changed = true;
    }
    if (changed) await prof.save();
  }

  // 2. Education
  const eduDocs = await Education.find({ coverImageUrl: { $in: targetArr } });
  for (const edu of eduDocs) {
    edu.coverImageUrl = options.newUrl;
    edu.coverImagePublicId = options.newPublicId;
    await edu.save();
    updatedRefs.push(`Education: ${edu.degree || edu.institution}`);
  }

  // 3. Projects
  const projDocs = await Project.find({ thumbnailUrl: { $in: targetArr } });
  for (const proj of projDocs) {
    proj.thumbnailUrl = options.newUrl;
    proj.thumbnailPublicId = options.newPublicId;
    await proj.save();
    updatedRefs.push(`Project: ${proj.title}`);
  }

  // 4. Certificates
  const certDocs = await Certificate.find({ fileUrl: { $in: targetArr } });
  for (const cert of certDocs) {
    cert.fileUrl = options.newUrl;
    cert.filePublicId = options.newPublicId;
    if (options.newFileType) cert.fileType = options.newFileType;
    await cert.save();
    updatedRefs.push(`Certificate: ${cert.name}`);
  }

  // 5. Experience
  const expDocs = await Experience.find({ imageUrl: { $in: targetArr } });
  for (const exp of expDocs) {
    exp.imageUrl = options.newUrl;
    exp.imagePublicId = options.newPublicId;
    await exp.save();
    updatedRefs.push(`Experience: ${exp.title} @ ${exp.organization}`);
  }

  // 6. Skills
  const skillDocs = await Skill.find({ iconUrl: { $in: targetArr } });
  for (const skill of skillDocs) {
    skill.iconUrl = options.newUrl;
    skill.iconPublicId = options.newPublicId;
    await skill.save();
    updatedRefs.push(`Skill: ${skill.name}`);
  }

  // 6. SiteSettings (live & draft)
  const settingsDocs = await SiteSettings.find();
  const patchConfig = (cfg: SiteConfigPayload, prefix: string): boolean => {
    let changed = false;
    if (cfg.appearance?.heroBackgroundImageUrl && targets.has(cfg.appearance.heroBackgroundImageUrl)) {
      cfg.appearance.heroBackgroundImageUrl = options.newUrl;
      updatedRefs.push(`${prefix}Hero Background`);
      changed = true;
    }
    if (cfg.appearance?.aboutImageUrl && targets.has(cfg.appearance.aboutImageUrl)) {
      cfg.appearance.aboutImageUrl = options.newUrl;
      updatedRefs.push(`${prefix}About Banner`);
      changed = true;
    }
    if (cfg.appearance?.backgroundOptions?.imageUrl && targets.has(cfg.appearance.backgroundOptions.imageUrl)) {
      cfg.appearance.backgroundOptions.imageUrl = options.newUrl;
      updatedRefs.push(`${prefix}Global Background`);
      changed = true;
    }
    if (cfg.seo?.ogImageUrl && targets.has(cfg.seo.ogImageUrl)) {
      cfg.seo.ogImageUrl = options.newUrl;
      updatedRefs.push(`${prefix}SEO OG Image`);
      changed = true;
    }
    if (cfg.seo?.logoUrl && targets.has(cfg.seo.logoUrl)) {
      cfg.seo.logoUrl = options.newUrl;
      updatedRefs.push(`${prefix}Brand Logo`);
      changed = true;
    }
    if (cfg.seo?.faviconUrl && targets.has(cfg.seo.faviconUrl)) {
      cfg.seo.faviconUrl = options.newUrl;
      updatedRefs.push(`${prefix}Site Favicon`);
      changed = true;
    }
    for (const sec of cfg.sections ?? []) {
      if (sec.backgroundImageUrl && targets.has(sec.backgroundImageUrl)) {
        sec.backgroundImageUrl = options.newUrl;
        updatedRefs.push(`${prefix}Section (${sec.key}) Background`);
        changed = true;
      }
    }
    return changed;
  };

  for (const sDoc of settingsDocs) {
    const liveChanged = patchConfig(sDoc as unknown as SiteConfigPayload, "");
    let draftChanged = false;
    if (sDoc.draft) {
      draftChanged = patchConfig(sDoc.draft, "Draft · ");
      if (draftChanged) sDoc.markModified("draft");
    }
    if (liveChanged || draftChanged) {
      await sDoc.save();
    }
  }

  return updatedRefs;
}
