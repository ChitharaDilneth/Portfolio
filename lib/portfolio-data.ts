import { getAdminSession } from "@/lib/auth";
import {
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_PORTFOLIO_DATA,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
  DEFAULT_SOCIAL_LINKS,
} from "@/lib/default-data";
import { dbConnect, isDatabaseConfigured, isValidObjectId } from "@/lib/mongodb";
import { Certificate } from "@/models/Certificate";
import { Education } from "@/models/Education";
import { Experience } from "@/models/Experience";
import { Message } from "@/models/Message";
import { Profile } from "@/models/Profile";
import { Project } from "@/models/Project";
import { SiteSettings } from "@/models/SiteSettings";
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
  };
}

function mergeSettings(raw: unknown, useDraft: boolean): SiteSettingsDTO {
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
    navigation:
      Array.isArray(source.navigation) && source.navigation.length > 0
        ? [...source.navigation].sort((a, b) => a.order - b.order)
        : DEFAULT_SITE_SETTINGS.navigation,
    seo: { ...DEFAULT_SITE_SETTINGS.seo, ...source.seo },
    footer: { ...DEFAULT_SITE_SETTINGS.footer, ...source.footer },
    visibility: { ...DEFAULT_SITE_SETTINGS.visibility, ...source.visibility },
    draft: doc.draft ?? null,
    hasUnpublishedChanges: Boolean(doc.hasUnpublishedChanges),
    publishedAt: doc.publishedAt,
    updatedAt: doc.updatedAt,
  };
}

export async function getPortfolioData(options?: {
  includeDraftPreview?: boolean;
}): Promise<PortfolioDataDTO> {
  let isPreviewMode = false;
  if (options?.includeDraftPreview) {
    const session = await getAdminSession();
    isPreviewMode = Boolean(session);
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
      skillDocs,
      projectDocs,
      certificateDocs,
      experienceDocs,
      socialDocs,
      settingsDoc,
    ] = await Promise.all([
      Profile.findOne().sort({ updatedAt: -1 }).lean(),
      Education.find().sort({ order: 1, createdAt: -1 }).lean(),
      Skill.find({ isVisible: { $ne: false } }).sort({ order: 1, name: 1 }).lean(),
      Project.find().sort({ featured: -1, order: 1, createdAt: -1 }).lean(),
      Certificate.find().sort({ order: 1, createdAt: -1 }).lean(),
      Experience.find().sort({ order: 1, createdAt: -1 }).lean(),
      SocialLink.find().sort({ order: 1, createdAt: -1 }).lean(),
      SiteSettings.findOne().sort({ updatedAt: -1 }).lean(),
    ]);

    const settings = mergeSettings(settingsDoc, isPreviewMode);

    const hasAnyDbContent = Boolean(
      profileDoc ||
        educationDocs.length ||
        skillDocs.length ||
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

    return {
      profile: profileDoc ? mergeProfile(profileDoc) : DEFAULT_PROFILE,
      education: educationDocs.length
        ? serialize<EducationDTO[]>(educationDocs)
        : DEFAULT_EDUCATION,
      skills: skillDocs.length ? serialize<SkillDTO[]>(skillDocs) : DEFAULT_SKILLS,
      projects: projectDocs.length
        ? serialize<ProjectDTO[]>(projectDocs)
        : DEFAULT_PROJECTS,
      certificates: certificateDocs.length
        ? serialize<CertificateDTO[]>(certificateDocs)
        : DEFAULT_CERTIFICATES,
      experiences: serialize<ExperienceDTO[]>(experienceDocs),
      socialLinks: socialDocs.length
        ? serialize<SocialLinkDTO[]>(socialDocs)
        : DEFAULT_SOCIAL_LINKS,
      settings,
      isDemoData: !profileDoc,
      isPreviewMode,
    };
  } catch (error) {
    console.error("[Portfolio Data Error]", error);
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
    console.error("[Project Lookup Error]", error);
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
  };
}
