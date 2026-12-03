import { getAdminSession } from "@/lib/auth";
import {
  DEFAULT_PORTFOLIO_DATA,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
} from "@/lib/default-data";
import { dbConnect, isDatabaseConfigured, isValidObjectId } from "@/lib/mongodb";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { MediaAsset } from "@/models/MediaAsset";
import { Message } from "@/models/Message";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
import { SiteVersion } from "@/models/SiteVersion";
import { Skill } from "@/models/Skill";
import { SocialLink } from "@/models/SocialLink";
import type {
  CertificateDTO,
  DashboardStatsDTO,
  EducationDTO,
  ExperienceDTO,
  PortfolioDataDTO,
  ProfileDTO,
  ProjectDTO,
  RecentActivityItem,
  SiteConfigPayload,
  SiteSettingsDTO,
  SkillDTO,
  SocialLinkDTO,
} from "@/types/portfolio";

function serialize<T>(value: unknown): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

export function mergeProfile(raw: unknown): ProfileDTO {
  if (!raw) return DEFAULT_PROFILE;
  const doc = serialize<Partial<ProfileDTO>>(raw);
  return {
    ...DEFAULT_PROFILE,
    ...doc,
    aboutHeading: doc.aboutHeading ?? DEFAULT_PROFILE.aboutHeading,
    aboutShowExtendedDetails:
      typeof doc.aboutShowExtendedDetails === "boolean"
        ? doc.aboutShowExtendedDetails
        : DEFAULT_PROFILE.aboutShowExtendedDetails,
    focusAreasCard: {
      ...DEFAULT_PROFILE.focusAreasCard,
      ...doc.focusAreasCard,
      iconKey: doc.focusAreasCard?.iconKey || DEFAULT_PROFILE.focusAreasCard.iconKey,
    },
    academicsCard: {
      ...DEFAULT_PROFILE.academicsCard,
      ...doc.academicsCard,
      iconKey: doc.academicsCard?.iconKey || DEFAULT_PROFILE.academicsCard.iconKey,
    },
    careerPhilosophyCard: {
      ...DEFAULT_PROFILE.careerPhilosophyCard,
      ...doc.careerPhilosophyCard,
      iconKey:
        doc.careerPhilosophyCard?.iconKey ||
        DEFAULT_PROFILE.careerPhilosophyCard.iconKey,
    },
    aboutCards: Array.isArray(doc.aboutCards) && doc.aboutCards.length > 0
      ? doc.aboutCards
      : undefined,
    aboutConfig: doc.aboutConfig ?? undefined,
    floatingTechIcons: (() => {
      const icons = doc.floatingTechIcons;
      if (!Array.isArray(icons) || icons.length === 0) {
        return DEFAULT_PROFILE.floatingTechIcons;
      }
      const isLegacyStarter5 =
        icons.length === 5 &&
        icons[0]?.iconKey === "python" &&
        icons[1]?.iconKey === "cpu" &&
        icons[2]?.iconKey === "typescript" &&
        icons[3]?.iconKey === "nextjs" &&
        icons[4]?.iconKey === "mongodb";
      const isLegacyStarter11 =
        icons.length === 11 &&
        icons[0]?.iconKey === "html5" &&
        icons[1]?.iconKey === "java" &&
        icons[6]?.iconKey === "code" &&
        icons[10]?.iconKey === "cc";
      return isLegacyStarter5 || isLegacyStarter11
        ? DEFAULT_PROFILE.floatingTechIcons
        : icons;
    })(),
  };
}

function normalizeLegacyNavOrder(
  navigation?: SiteSettingsDTO["navigation"]
): SiteSettingsDTO["navigation"] {
  if (!Array.isArray(navigation) || navigation.length === 0) {
    return DEFAULT_SITE_SETTINGS.navigation;
  }
  const sorted = [...navigation].sort((a, b) => a.order - b.order);
  const ids = sorted.map((n) => n.id);
  const legacyOrder = [
    "home",
    "about",
    "education",
    "skills",
    "projects",
    "certificates",
    "contact",
  ];
  const isLegacyDefault =
    ids.length === legacyOrder.length &&
    ids.every((id, idx) => id === legacyOrder[idx]);

  if (!isLegacyDefault) {
    return sorted;
  }

  const desiredOrder = [
    "home",
    "about",
    "education",
    "certificates",
    "skills",
    "projects",
    "contact",
  ];
  const byId = new Map(sorted.map((item) => [item.id, item]));
  return desiredOrder.map((id, idx) => ({
    ...byId.get(id)!,
    order: idx,
  }));
}

export function mergeSettings(raw: unknown, useDraft: boolean): SiteSettingsDTO {
  if (!raw) return DEFAULT_SITE_SETTINGS;
  const doc = serialize<SiteSettingsDTO>(raw);
  const source = useDraft && doc.draft ? doc.draft : doc;

  const mergedSections = (
    Array.isArray(source.sections) && source.sections.length > 0
      ? [...source.sections].sort((a, b) => a.order - b.order)
      : DEFAULT_SITE_SETTINGS.sections
  ).map((section) => ({
    ...section,
    backgroundColor:
      section.backgroundColor !== undefined
        ? section.backgroundColor
        : section.key === "hero"
          ? ""
          : "#F5F6F7",
  }));

  return {
    _id: doc._id,
    appearance: { ...DEFAULT_SITE_SETTINGS.appearance, ...source.appearance },
    sections: mergedSections,
    navigation: normalizeLegacyNavOrder(source.navigation),
    seo: { ...DEFAULT_SITE_SETTINGS.seo, ...source.seo },
    footer: { ...DEFAULT_SITE_SETTINGS.footer, ...source.footer },
    visibility: { ...DEFAULT_SITE_SETTINGS.visibility, ...source.visibility },
    draft: doc.draft
      ? {
          ...doc.draft,
          navigation: normalizeLegacyNavOrder(doc.draft.navigation),
        }
      : null,
    hasUnpublishedChanges: Boolean(doc.hasUnpublishedChanges),
    publishedAt: doc.publishedAt,
    updatedAt: doc.updatedAt,
  };
}

export async function getPortfolioSyncToken(): Promise<string> {
  if (!isDatabaseConfigured()) return "unconfigured";
  await dbConnect();

  const [
    prof,
    eduCount,
    eduLatest,
    skillCount,
    skillLatest,
    projCount,
    projLatest,
    certCount,
    certLatest,
    expCount,
    expLatest,
    socCount,
    socLatest,
    setLatest,
  ] = await Promise.all([
    Profile.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    Education.countDocuments(),
    Education.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    Skill.countDocuments({ isVisible: { $ne: false } }),
    Skill.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    Project.countDocuments(),
    Project.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    Certificate.countDocuments(),
    Certificate.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    Experience.countDocuments(),
    Experience.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    SocialLink.countDocuments(),
    SocialLink.findOne().sort({ updatedAt: -1 }).select("updatedAt").lean(),
    SiteSettings.findOne().sort({ updatedAt: -1 }).select("updatedAt publishedAt").lean(),
  ]);

  const toMs = (d?: Date | string | null) => (d ? new Date(d).getTime() : 0);
  const maxUpdated = Math.max(
    toMs(prof?.updatedAt),
    toMs(eduLatest?.updatedAt),
    toMs(skillLatest?.updatedAt),
    toMs(projLatest?.updatedAt),
    toMs(certLatest?.updatedAt),
    toMs(expLatest?.updatedAt),
    toMs(socLatest?.updatedAt),
    toMs(setLatest?.updatedAt),
    toMs(setLatest?.publishedAt)
  );

  return `${eduCount}-${skillCount}-${projCount}-${certCount}-${expCount}-${socCount}:${maxUpdated}`;
}

export async function getPortfolioData(options?: {
  includeDraftPreview?: boolean;
  previewVersionId?: string;
}): Promise<PortfolioDataDTO> {
  let isPreviewMode = false;
  let versionConfigOverride: SiteConfigPayload | null = null;
  if (options?.includeDraftPreview || options?.previewVersionId) {
    const session = await getAdminSession();
    isPreviewMode = Boolean(session);
    if (isPreviewMode && options?.previewVersionId && isValidObjectId(options.previewVersionId)) {
      await dbConnect();
      const ver = await SiteVersion.findById(options.previewVersionId).lean();
      if (ver?.publishedConfig) {
        versionConfigOverride = serialize<SiteConfigPayload>(ver.publishedConfig);
      }
    }
  }

  if (!isDatabaseConfigured()) {
    return {
      ...DEFAULT_PORTFOLIO_DATA,
      isPreviewMode,
    };
  }

  try {
    await dbConnect();

    const [
      profileDoc,
      educationDocs,
      allSkillDocs,
      projectDocs,
      certificateDocs,
      experienceDocs,
      socialDocs,
      settingsDoc,
    ] = await Promise.all([
      Profile.findOne().sort({ updatedAt: -1 }).lean(),
      Education.find().sort({ order: 1, createdAt: -1 }).lean(),
      Skill.find().sort({ order: 1, name: 1 }).lean(),
      Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      Certificate.find().sort({ order: 1, createdAt: -1 }).lean(),
      Experience.find().sort({ order: 1, createdAt: -1 }).lean(),
      SocialLink.find().sort({ order: 1, createdAt: -1 }).lean(),
      SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
    ]);

    const visibleSkillDocs = allSkillDocs.filter((s) => s.isVisible !== false);

    const settings = versionConfigOverride
      ? mergeSettings(
          {
            ...versionConfigOverride,
            draft: null,
            hasUnpublishedChanges: false,
          },
          false
        )
      : mergeSettings(settingsDoc, isPreviewMode);

    const hasAnyDbContent = Boolean(
      profileDoc ||
        educationDocs.length ||
        allSkillDocs.length ||
        projectDocs.length ||
        certificateDocs.length ||
        experienceDocs.length ||
        socialDocs.length ||
        settingsDoc
    );

    if (!hasAnyDbContent) {
      return {
        ...DEFAULT_PORTFOLIO_DATA,
        isPreviewMode,
      };
    }

    const toMs = (d?: Date | string | null) => (d ? new Date(d).getTime() : 0);
    const maxUpdated = Math.max(
      toMs(profileDoc?.updatedAt),
      ...educationDocs.map((d) => toMs(d.updatedAt)),
      ...visibleSkillDocs.map((d) => toMs(d.updatedAt)),
      ...projectDocs.map((d) => toMs(d.updatedAt)),
      ...certificateDocs.map((d) => toMs(d.updatedAt)),
      ...experienceDocs.map((d) => toMs(d.updatedAt)),
      ...socialDocs.map((d) => toMs(d.updatedAt)),
      toMs(settingsDoc?.updatedAt),
      toMs(settingsDoc?.publishedAt)
    );
    const syncToken = `${educationDocs.length}-${visibleSkillDocs.length}-${projectDocs.length}-${certificateDocs.length}-${experienceDocs.length}-${socialDocs.length}:${maxUpdated}`;

    return {
      profile: profileDoc ? mergeProfile(profileDoc) : DEFAULT_PROFILE,
      education: serialize<EducationDTO[]>(educationDocs),
      skills: serialize<SkillDTO[]>(visibleSkillDocs),
      projects: serialize<ProjectDTO[]>(projectDocs),
      certificates: serialize<CertificateDTO[]>(certificateDocs),
      experiences: serialize<ExperienceDTO[]>(experienceDocs),
      socialLinks: serialize<SocialLinkDTO[]>(socialDocs),
      settings,
      isDemoData: !profileDoc,
      isPreviewMode,
      syncToken,
    };
  } catch (error) {
    console.warn(
      "[Portfolio Data Fallback]",
      error instanceof Error ? error.message : "Unable to reach database."
    );
    if (
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build"
    ) {
      throw new Error(
        "Unable to load portfolio data from MongoDB Atlas. Please try again shortly."
      );
    }
    return {
      ...DEFAULT_PORTFOLIO_DATA,
      isPreviewMode,
    };
  }
}

export async function getSiteSettingsForMetadata(): Promise<SiteSettingsDTO> {
  if (!isDatabaseConfigured()) {
    return DEFAULT_SITE_SETTINGS;
  }
  try {
    await dbConnect();
    const doc = await SiteSettings.findOne().sort({ updatedAt: -1 }).lean();
    return mergeSettings(doc, false);
  } catch {
    return DEFAULT_SITE_SETTINGS;
  }
}

export async function getProjectBySlugOrId(
  slugOrId: string
): Promise<ProjectDTO | null> {
  if (!isDatabaseConfigured()) {
    return (
      DEFAULT_PROJECTS.find(
        (p) => p.slug === slugOrId || p._id === slugOrId
      ) ?? null
    );
  }

  try {
    await dbConnect();
    const query = isValidObjectId(slugOrId)
      ? { $or: [{ _id: slugOrId }, { slug: slugOrId }] }
      : { slug: slugOrId };
    const doc = await Project.findOne(query).lean();
    if (doc) {
      return serialize<ProjectDTO>(doc);
    }
    const projectCount = await Project.countDocuments();
    if (projectCount === 0) {
      return (
        DEFAULT_PROJECTS.find(
          (p) => p.slug === slugOrId || p._id === slugOrId
        ) ?? null
      );
    }
    return null;
  } catch (error) {
    console.warn(
      "[Project Lookup Fallback]",
      error instanceof Error ? error.message : "Unable to reach database."
    );
    if (
      process.env.NODE_ENV === "production" &&
      process.env.NEXT_PHASE !== "phase-production-build"
    ) {
      throw new Error(
        "Unable to load project details from MongoDB Atlas. Please try again shortly."
      );
    }
    return (
      DEFAULT_PROJECTS.find(
        (p) => p.slug === slugOrId || p._id === slugOrId
      ) ?? null
    );
  }
}

export async function getDashboardStats(): Promise<DashboardStatsDTO> {
  await dbConnect();
  const [
    projectsCount,
    featuredProjectsCount,
    skillsCount,
    educationCount,
    certificatesCount,
    experienceCount,
    messagesCount,
    unreadMessagesCount,
    socialLinksCount,
    mediaAssetsCount,
    versionsCount,
  ] = await Promise.all([
    Project.countDocuments(),
    Project.countDocuments({ featured: true }),
    Skill.countDocuments(),
    Education.countDocuments(),
    Certificate.countDocuments(),
    Experience.countDocuments(),
    Message.countDocuments(),
    Message.countDocuments({ isRead: false }),
    SocialLink.countDocuments(),
    MediaAsset.countDocuments(),
    SiteVersion.countDocuments(),
  ]);

  return {
    projectsCount,
    featuredProjectsCount,
    skillsCount,
    educationCount,
    certificatesCount,
    experienceCount,
    messagesCount,
    unreadMessagesCount,
    socialLinksCount,
    mediaAssetsCount,
    versionsCount,
  };
}

export async function getRecentAdminActivity(): Promise<RecentActivityItem[]> {
  if (!isDatabaseConfigured()) return [];
  await dbConnect();

  const [latestVersions, latestMessages, latestProjects, latestMedia, latestProfile] =
    await Promise.all([
      SiteVersion.find()
        .sort({ createdAt: -1 })
        .limit(4)
        .select("versionNumber description publishedByName createdAt")
        .lean(),
      Message.find()
        .sort({ createdAt: -1 })
        .limit(4)
        .select("fullName subject isRead createdAt")
        .lean(),
      Project.find()
        .sort({ updatedAt: -1 })
        .limit(3)
        .select("title category updatedAt")
        .lean(),
      MediaAsset.find()
        .sort({ createdAt: -1 })
        .limit(3)
        .select("title category createdAt")
        .lean(),
      Profile.findOne().sort({ updatedAt: -1 }).select("fullName updatedAt").lean(),
    ]);

  const items: RecentActivityItem[] = [
    ...latestVersions.map((v) => ({
      id: `ver-${v._id.toString()}`,
      kind: "publish" as const,
      title: `Published Version v${v.versionNumber}`,
      detail: `${v.description || "Site configuration"} · by ${v.publishedByName}`,
      timestamp: new Date(v.createdAt).toISOString(),
    })),
    ...latestMessages.map((m) => ({
      id: `msg-${m._id.toString()}`,
      kind: "message" as const,
      title: `${m.isRead ? "Message" : "Unread Message"} from ${m.fullName}`,
      detail: m.subject,
      timestamp: new Date(m.createdAt).toISOString(),
    })),
    ...latestProjects.map((p) => ({
      id: `proj-${p._id.toString()}`,
      kind: "project" as const,
      title: `Project updated: ${p.title}`,
      detail: p.category,
      timestamp: new Date(p.updatedAt).toISOString(),
    })),
    ...latestMedia.map((a) => ({
      id: `med-${a._id.toString()}`,
      kind: "media" as const,
      title: `Media uploaded: ${a.title}`,
      detail: `Category: ${a.category}`,
      timestamp: new Date(a.createdAt).toISOString(),
    })),
  ];

  if (latestProfile?.updatedAt) {
    items.push({
      id: `prof-${latestProfile._id.toString()}`,
      kind: "profile",
      title: "Profile & About details saved",
      detail: latestProfile.fullName,
      timestamp: new Date(latestProfile.updatedAt).toISOString(),
    });
  }

  return items
    .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
    .slice(0, 10);
}
