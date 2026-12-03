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
  "Ongoing",
  "Completed",
] as const;

export type EducationStatus =
  | (typeof EDUCATION_STATUSES)[number]
  | "Current"
  | "Expected";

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

export const CLOUDINARY_FOLDERS = [
  "portfolio/profile",
  "portfolio/education",
  "portfolio/certificates",
  "portfolio/projects",
  "portfolio/about",
  "portfolio/general",
] as const;
export type CloudinaryFolder = (typeof CLOUDINARY_FOLDERS)[number];

export const MEDIA_CATEGORIES = [
  "profile",
  "education",
  "certificates",
  "projects",
  "about",
  "general",
  "hero-background",
  "branding",
  "section-background",
  "icons",
  "other",
] as const;
export type MediaCategory = (typeof MEDIA_CATEGORIES)[number];

export interface ImageTransformSettings {
  aspectPreset?: "free" | "1:1" | "4:5" | "16:9" | "3:2";
  cropX?: number;
  cropY?: number;
  cropWidth?: number;
  cropHeight?: number;
  zoom?: number;
  rotation?: number;
  flipX?: boolean;
  flipY?: boolean;
  objectFit?: "cover" | "contain" | "fill";
  focalX?: number;
  focalY?: number;
  objectPosition?: string;
  scale?: number;
}

export interface ExtendedAppearanceColors {
  backgroundColor?: string;
  cardBackground?: string;
  textColor?: string;
  headingColor?: string;
  mutedTextColor?: string;
  borderColor?: string;
  buttonBgColor?: string;
  buttonTextColor?: string;
  buttonHoverColor?: string;
  hoverColor?: string;
}

export interface AppearanceBackgroundOptions {
  type?: "solid" | "gradient" | "image";
  gradient?: string;
  imageUrl?: string;
  position?: string;
  scale?: string;
  repeat?: "no-repeat" | "repeat" | "repeat-x" | "repeat-y";
  overlayColor?: string;
  overlayOpacity?: number;
  blur?: number;
}

export interface AppearanceTypographyOptions {
  headingFont?: "playfair" | FontOption;
  bodySizeScale?: number;
  headingSizeScale?: number;
  headingWeight?: "600" | "700" | "800";
  lineHeight?: "compact" | "normal" | "relaxed";
  letterSpacing?: "tight" | "normal" | "wide";
  textAlign?: "inherit" | "left" | "center" | "right";
  tabletScale?: number;
  mobileScale?: number;
}

export interface AppearanceButtonOptions {
  borderColor?: string;
  borderRadiusPx?: number;
  size?: "sm" | "md" | "lg";
  paddingX?: number;
  hoverEffect?: "lift" | "glow" | "none";
  shadow?: "none" | "soft" | "strong";
}

export interface AppearanceCardOptions {
  borderColor?: string;
  borderRadiusPx?: number;
  shadow?: "none" | "soft" | "strong";
  paddingScale?: "compact" | "normal" | "spacious";
  hoverAnimation?: "lift" | "subtle" | "none";
  spacingScale?: "compact" | "normal" | "spacious";
}

export interface AppearanceLayoutOptions {
  containerWidth?: "1280px" | "1440px" | "1680px" | "100%";
  contentAlign?: "inherit" | "left" | "center";
  gridColumns?: 2 | 3 | 4;
  aboutImageTransform?: ImageTransformSettings;
}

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
  extendedColors?: ExtendedAppearanceColors;
  backgroundOptions?: AppearanceBackgroundOptions;
  typography?: AppearanceTypographyOptions;
  buttonOptions?: AppearanceButtonOptions;
  cardOptions?: AppearanceCardOptions;
  layoutOptions?: AppearanceLayoutOptions;
}

export interface SectionResponsiveDeviceConfig {
  paddingY?: string;
  align?: "inherit" | "left" | "center" | "right";
  headingScale?: number;
  bodyScale?: number;
  columns?: number;
  imagePosition?: string;
  background?: string;
}

export interface SectionResponsiveConfig {
  desktop?: SectionResponsiveDeviceConfig;
  tablet?: SectionResponsiveDeviceConfig;
  mobile?: SectionResponsiveDeviceConfig;
}

export interface SectionLayoutConfig {
  key: SectionKey;
  enabled: boolean;
  order: number;
  eyebrow: string;
  heading: string;
  subtitle?: string;
  description: string;
  styleVariant: "light" | "subtle" | "dark";
  backgroundColor?: string;
  backgroundImageUrl?: string;
  backgroundGradient?: string;
  backgroundPosition?: string;
  backgroundSize?: string;
  backgroundRepeat?: "no-repeat" | "repeat" | "repeat-x" | "repeat-y";
  overlayColor?: string;
  overlayOpacity?: number;
  backdropBlur?: number;
  paddingY?: string;
  minHeight?: string;
  containerWidth?: "default" | "narrow" | "wide" | "full";
  contentAlign?: "inherit" | "left" | "center" | "right";
  textColor?: string;
  headingColor?: string;
  accentColor?: string;
  headingSizeScale?: number;
  bodySizeScale?: number;
  responsive?: SectionResponsiveConfig;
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
  isVisible?: boolean;
}

export interface AboutSectionConfig {
  sectionEnabled?: boolean;
  outerBackground?: string;
  outerPaddingY?: "compact" | "default" | "spacious";
  containerBackground?: string;
  containerBorderColor?: string;
  containerRadiusPx?: number;
  showCornerGlows?: boolean;
  headingColor?: string;
  showDivider?: boolean;
  dividerColor?: string;
  subtitleText?: string;
  bioColor?: string;
  bioAlign?: "center" | "left" | "right" | "justify";
  bioSize?: "sm" | "md" | "lg";
  aboutImageUrl?: string;
  aboutImagePublicId?: string;
  aboutImageTransform?: ImageTransformSettings;
  gridColumns?: 1 | 2 | 3 | 4;
  cardBackground?: string;
  cardBorderColor?: string;
  cardRadiusPx?: number;
  cardAlign?: "center" | "left";
  cardTitleColor?: string;
  cardTextColor?: string;
  cardIconBg?: string;
  cardIconColor?: string;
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
  profileImageTransform?: ImageTransformSettings;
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
  aboutCards?: AboutCardData[];
  aboutConfig?: AboutSectionConfig;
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
  coverImageUrl?: string;
  coverImagePublicId?: string;
  isVisible?: boolean;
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
  iconPublicId?: string;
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
  isVisible?: boolean;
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
  imageUrl?: string;
  imagePublicId?: string;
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
  mediaAssetsCount?: number;
  versionsCount?: number;
}

export interface MediaAssetDTO {
  _id: string;
  title: string;
  altText?: string;
  url: string;
  publicId: string;
  originalUrl: string;
  originalPublicId?: string;
  folder?: string;
  category: MediaCategory;
  fileType: "image" | "pdf";
  resourceType?: "image" | "raw";
  format?: string;
  mimeType?: string;
  fileHash?: string;
  bytes: number;
  width?: number;
  height?: number;
  storage: "cloudinary" | "local";
  transformSettings?: ImageTransformSettings;
  metadata?: Record<string, unknown>;
  usedIn?: string[];
  createdAt: string;
  updatedAt?: string;
}

export interface SiteVersionDTO {
  _id: string;
  versionNumber: number;
  description: string;
  changedFields: string[];
  publishedByName: string;
  publishedByEmail: string;
  previousConfig: SiteConfigPayload;
  publishedConfig: SiteConfigPayload;
  createdAt: string;
}

export interface RecentActivityItem {
  id: string;
  kind: "publish" | "message" | "project" | "media" | "profile";
  title: string;
  detail: string;
  timestamp: string;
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
  syncToken?: string;
}
