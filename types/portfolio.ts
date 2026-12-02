export const SKILL_CATEGORIES = [
  "Programming Languages",
  "AI & Machine Learning",
  "Frontend Development",
  "Backend Development",
  "Database Technologies",
  "Development Tools",
  "Design Tools",
  "Other Technical Skills",
] as const;

export type SkillCategory = (typeof SKILL_CATEGORIES)[number];

export const EXPERIENCE_TYPES = [
  "Internship",
  "Volunteer",
  "University Activity",
  "Hackathon",
  "Workshop",
  "Leadership",
  "Professional",
] as const;

export type ExperienceType = (typeof EXPERIENCE_TYPES)[number];

export const EDUCATION_STATUSES = [
  "Current",
  "Completed",
  "Expected",
] as const;

export type EducationStatus = (typeof EDUCATION_STATUSES)[number];

export const ADMIN_ROLES = ["superadmin", "admin", "editor"] as const;
export type AdminRole = (typeof ADMIN_ROLES)[number];

export const ADMIN_PERMISSIONS = [
  "profile",
  "content",
  "appearance",
  "layout",
  "settings",
  "messages",
  "security",
] as const;
export type AdminPermission = (typeof ADMIN_PERMISSIONS)[number];

export const SECTION_KEYS = [
  "hero",
  "about",
  "education",
  "skills",
  "projects",
  "certificates",
  "experience",
  "contact",
] as const;
export type SectionKey = (typeof SECTION_KEYS)[number];

export const FONT_OPTIONS = [
  { id: "plus-jakarta", label: "Plus Jakarta Sans (Default)" },
  { id: "inter", label: "Inter" },
  { id: "space-grotesk", label: "Space Grotesk" },
  { id: "dm-sans", label: "DM Sans" },
] as const;
export type FontOption = (typeof FONT_OPTIONS)[number]["id"];

export const MONO_FONT_OPTIONS = [
  { id: "jetbrains-mono", label: "JetBrains Mono (Default)" },
  { id: "fira-code", label: "Fira Code" },
] as const;
export type MonoFontOption = (typeof MONO_FONT_OPTIONS)[number]["id"];

export interface AppearanceSettings {
  themeMode: "diagonal-split" | "light-minimal" | "dark-contrast";
  primaryColor: string;
  secondaryColor: string;
  surfaceColor: string;
  darkElevatedColor: string;
  accentColor: string;
  accentLightColor: string;
  fontFamily: FontOption;
  monoFont: MonoFontOption;
  buttonStyle: "pill" | "rounded" | "sharp";
  cardStyle: "bordered" | "elevated" | "flat";
  sectionSpacing: "compact" | "comfortable" | "spacious";
  heroBackgroundImageUrl: string;
  aboutImageUrl: string;
}

export interface SectionLayoutConfig {
  key: SectionKey;
  enabled: boolean;
  order: number;
  eyebrow: string;
  heading: string;
  description: string;
  styleVariant: "light" | "subtle" | "dark";
  backgroundColor?: string;
}

export interface NavItemConfig {
  id: string;
  label: string;
  href: string;
  enabled: boolean;
  order: number;
}

export interface SeoSettings {
  siteTitle: string;
  siteDescription: string;
  keywords: string[];
  ogImageUrl: string;
  faviconUrl: string;
  logoUrl: string;
}

export interface FooterSettings {
  tagline: string;
  copyrightName: string;
  showAdminLink: boolean;
  showBackToTop: boolean;
}

export interface VisibilitySettings {
  siteVisible: boolean;
  maintenanceMode: boolean;
  maintenanceTitle: string;
  maintenanceMessage: string;
}

export interface SiteConfigPayload {
  appearance: AppearanceSettings;
  sections: SectionLayoutConfig[];
  navigation: NavItemConfig[];
  seo: SeoSettings;
  footer: FooterSettings;
  visibility: VisibilitySettings;
}

export interface SiteSettingsDTO extends SiteConfigPayload {
  _id?: string;
  draft?: SiteConfigPayload | null;
  hasUnpublishedChanges: boolean;
  publishedAt?: string;
  updatedAt?: string;
}

export interface AboutCardData {
  title: string;
  description: string;
  highlights: string[];
  iconKey?: string;
}

export interface FloatingTechIcon {
  name: string;
  iconKey: string;
}

export interface ProfileDTO {
  _id?: string;
  fullName: string;
  initials: string;
  title: string;
  greeting: string;
  shortBio: string;
  profileImageUrl: string;
  profileImagePublicId?: string;
  cvUrl: string;
  location: string;
  availabilityStatus: string;
  email: string;
  aboutHeading?: string;
  aboutBio: string;
  aboutShowExtendedDetails?: boolean;
  aboutEducationSummary: string;
  aboutAmbitions: string;
  aboutInterests: string[];
  aboutStrengths: string[];
  aboutGoals: string;
  focusAreasCard: AboutCardData;
  academicsCard: AboutCardData;
  careerPhilosophyCard: AboutCardData;
  floatingTechIcons: FloatingTechIcon[];
  updatedAt?: string;
}

export interface EducationDTO {
  _id: string;
  institution: string;
  degree: string;
  fieldOfStudy?: string;
  startDate: string;
  endDate: string;
  status: EducationStatus;
  gpaOrGrade?: string;
  location?: string;
  badgeText?: string;
  iconKey?: string;
  achievements: string[];
  description?: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface SkillDTO {
  _id: string;
  name: string;
  category: SkillCategory;
  iconKey: string;
  iconUrl?: string;
  isVisible: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ProjectDTO {
  _id: string;
  title: string;
  slug: string;
  summary: string;
  description: string;
  thumbnailUrl: string;
  thumbnailPublicId?: string;
  technologies: string[];
  githubUrl?: string;
  liveDemoUrl?: string;
  category: string;
  completionDate: string;
  featured: boolean;
  highlights: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CertificateDTO {
  _id: string;
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  verificationUrl?: string;
  fileUrl: string;
  filePublicId?: string;
  fileType: "image" | "pdf";
  description?: string;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface ExperienceDTO {
  _id: string;
  title: string;
  organization: string;
  type: ExperienceType;
  startDate: string;
  endDate: string;
  isCurrent: boolean;
  location?: string;
  description: string;
  highlights: string[];
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface MessageDTO {
  _id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  updatedAt?: string;
}

export interface SocialLinkDTO {
  _id: string;
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  isPrimary: boolean;
  order: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface AdminUserDTO {
  _id: string;
  name: string;
  email: string;
  role: AdminRole;
  permissions: AdminPermission[];
  lastLoginAt?: string;
  createdAt?: string;
}

export interface DashboardStatsDTO {
  projectsCount: number;
  featuredProjectsCount: number;
  skillsCount: number;
  educationCount: number;
  certificatesCount: number;
  experienceCount: number;
  messagesCount: number;
  unreadMessagesCount: number;
  socialLinksCount: number;
}

export interface PortfolioDataDTO {
  profile: ProfileDTO;
  education: EducationDTO[];
  skills: SkillDTO[];
  projects: ProjectDTO[];
  certificates: CertificateDTO[];
  experiences: ExperienceDTO[];
  socialLinks: SocialLinkDTO[];
  settings: SiteSettingsDTO;
  isDemoData: boolean;
  isPreviewMode?: boolean;
}
