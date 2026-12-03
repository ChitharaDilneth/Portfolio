import { z } from "zod";
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  EXPERIENCE_TYPES,
  MEDIA_CATEGORIES,
  SECTION_KEYS,
  SKILL_CATEGORIES,
} from "@/types/portfolio";

const safeUrlSchema = z
  .string()
  .trim()
  .refine(
    (val) =>
      val === "" ||
      val.startsWith("/") ||
      val.startsWith("https://") ||
      val.startsWith("http://") ||
      val.startsWith("mailto:"),
    { message: "URL must start with https://, http://, mailto:, or /" }
  );

export const aboutCardSchema = z.object({
  title: z.string().trim().min(2).max(80),
  description: z.string().trim().min(4).max(800),
  highlights: z.array(z.string().trim().min(1).max(160)).max(8).default([]),
  iconKey: z.string().trim().max(40).optional().default(""),
  isVisible: z.boolean().optional().default(true),
});

export const imageTransformSchema = z.object({
  aspectPreset: z.enum(["free", "1:1", "4:5", "16:9", "3:2"]).optional().default("free"),
  cropX: z.coerce.number().min(0).max(100).optional().default(0),
  cropY: z.coerce.number().min(0).max(100).optional().default(0),
  cropWidth: z.coerce.number().min(1).max(100).optional().default(100),
  cropHeight: z.coerce.number().min(1).max(100).optional().default(100),
  zoom: z.coerce.number().min(0.25).max(4).optional().default(1),
  rotation: z.coerce.number().min(-360).max(360).optional().default(0),
  flipX: z.boolean().optional().default(false),
  flipY: z.boolean().optional().default(false),
  objectFit: z.enum(["cover", "contain", "fill"]).optional().default("cover"),
  focalX: z.coerce.number().min(0).max(100).optional().default(50),
  focalY: z.coerce.number().min(0).max(100).optional().default(50),
  objectPosition: z.string().trim().max(40).optional().default("50% 50%"),
  scale: z.coerce.number().min(0.25).max(3).optional().default(1),
});

export const aboutSectionConfigSchema = z.object({
  sectionEnabled: z.boolean().optional(),
  outerBackground: z.string().trim().max(40).optional(),
  outerPaddingY: z.enum(["compact", "default", "spacious"]).optional(),
  containerBackground: z.string().trim().max(40).optional(),
  containerBorderColor: z.string().trim().max(40).optional(),
  containerRadiusPx: z.coerce.number().min(0).max(60).optional(),
  showCornerGlows: z.boolean().optional(),
  headingColor: z.string().trim().max(40).optional(),
  showDivider: z.boolean().optional(),
  dividerColor: z.string().trim().max(40).optional(),
  subtitleText: z.string().trim().max(300).optional(),
  bioColor: z.string().trim().max(40).optional(),
  bioAlign: z.enum(["center", "left", "right", "justify"]).optional(),
  bioSize: z.enum(["sm", "md", "lg"]).optional(),
  aboutImageUrl: safeUrlSchema.optional(),
  aboutImagePublicId: z.string().trim().max(260).optional(),
  aboutImageTransform: imageTransformSchema.optional(),
  gridColumns: z.coerce
    .number()
    .pipe(z.union([z.literal(1), z.literal(2), z.literal(3), z.literal(4)]))
    .optional(),
  cardBackground: z.string().trim().max(40).optional(),
  cardBorderColor: z.string().trim().max(40).optional(),
  cardRadiusPx: z.coerce.number().min(0).max(48).optional(),
  cardAlign: z.enum(["center", "left"]).optional(),
  cardTitleColor: z.string().trim().max(40).optional(),
  cardTextColor: z.string().trim().max(40).optional(),
  cardIconBg: z.string().trim().max(40).optional(),
  cardIconColor: z.string().trim().max(40).optional(),
});

export const mediaAssetCreateSchema = z.object({
  title: z.string().trim().min(1, "Media title is required").max(160),
  altText: z.string().trim().max(240).optional().default(""),
  url: safeUrlSchema.refine((v) => v.length > 0, "Media URL is required"),
  publicId: z.string().trim().min(1).max(260),
  originalUrl: safeUrlSchema.optional(),
  originalPublicId: z.string().trim().max(260).optional().default(""),
  folder: z.string().trim().max(120).optional().default("portfolio/general"),
  category: z.enum(MEDIA_CATEGORIES).default("other"),
  fileType: z.enum(["image", "pdf"]).default("image"),
  resourceType: z.enum(["image", "raw"]).optional().default("image"),
  format: z.string().trim().max(24).optional().default(""),
  mimeType: z.string().trim().max(80).optional().default(""),
  fileHash: z.string().trim().max(128).optional().default(""),
  bytes: z.coerce.number().min(0).default(0),
  width: z.coerce.number().int().min(0).optional(),
  height: z.coerce.number().int().min(0).optional(),
  storage: z.enum(["cloudinary", "local"]).default("local"),
  transformSettings: imageTransformSchema.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const mediaAssetUpdateSchema = z.object({
  title: z.string().trim().min(1).max(160).optional(),
  altText: z.string().trim().max(240).optional(),
  folder: z.string().trim().max(120).optional(),
  category: z.enum(MEDIA_CATEGORIES).optional(),
  url: safeUrlSchema.optional(),
  publicId: z.string().trim().max(260).optional(),
  width: z.coerce.number().int().min(0).optional(),
  height: z.coerce.number().int().min(0).optional(),
  bytes: z.coerce.number().min(0).optional(),
  transformSettings: imageTransformSchema.optional(),
});

export const cloudinarySignSchema = z.object({
  folder: z.string().trim().min(1).max(120).default("general"),
  mimeType: z.string().trim().min(1).max(80),
  fileSize: z.coerce.number().int().positive(),
  fileHash: z.string().trim().max(128).optional(),
  replaceAssetId: z.string().trim().max(64).optional(),
  skipDedupe: z.boolean().optional().default(false),
});

export const mediaReplaceJsonSchema = z.object({
  url: safeUrlSchema.refine((v) => v.length > 0, "Media URL is required"),
  publicId: z.string().trim().min(1).max(260),
  folder: z.string().trim().max(120).optional(),
  fileType: z.enum(["image", "pdf"]).optional().default("image"),
  resourceType: z.enum(["image", "raw"]).optional().default("image"),
  format: z.string().trim().max(24).optional().default(""),
  mimeType: z.string().trim().max(80).optional().default(""),
  fileHash: z.string().trim().max(128).optional().default(""),
  bytes: z.coerce.number().min(0).default(0),
  width: z.coerce.number().int().min(0).optional(),
  height: z.coerce.number().int().min(0).optional(),
  storage: z.enum(["cloudinary", "local"]).optional().default("cloudinary"),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export const floatingTechIconSchema = z.object({
  name: z.string().trim().min(1).max(40),
  iconKey: z.string().trim().min(1).max(40),
});

export const profileSchema = z.object({
  fullName: z.string().trim().min(2, "Full name is required").max(120),
  initials: z.string().trim().min(1, "Initials are required").max(8),
  title: z.string().trim().min(2, "Professional title is required").max(160),
  greeting: z.string().trim().min(1).max(60).default("Hi, I am"),
  shortBio: z.string().trim().min(10, "Short bio is required").max(500),
  profileImageUrl: safeUrlSchema.default("/images/profile-placeholder.svg"),
  profileImagePublicId: z.string().trim().max(200).optional(),
  profileImageTransform: imageTransformSchema.optional(),
  cvUrl: safeUrlSchema.default(""),
  location: z.string().trim().min(2, "Location is required").max(120),
  availabilityStatus: z.string().trim().min(2, "Availability status is required").max(160),
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  aboutHeading: z.string().trim().min(1).max(120).optional().default("About Me"),
  aboutBio: z.string().trim().min(20, "Biography is required").max(2500),
  aboutShowExtendedDetails: z.boolean().optional().default(false),
  aboutEducationSummary: z.string().trim().max(1000).optional().default(""),
  aboutAmbitions: z.string().trim().max(1000).optional().default(""),
  aboutInterests: z.array(z.string().trim().min(1).max(80)).max(15).default([]),
  aboutStrengths: z.array(z.string().trim().min(1).max(80)).max(15).default([]),
  aboutGoals: z.string().trim().max(1000).optional().default(""),
  focusAreasCard: aboutCardSchema,
  academicsCard: aboutCardSchema,
  careerPhilosophyCard: aboutCardSchema,
  aboutCards: z.array(aboutCardSchema).max(12).optional(),
  aboutConfig: aboutSectionConfigSchema.optional(),
  floatingTechIcons: z.array(floatingTechIconSchema).max(16),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2, "Institution name is required").max(160),
  degree: z.string().trim().max(160).optional().default(""),
  fieldOfStudy: z.string().trim().max(160).optional().default(""),
  startDate: z.string().trim().max(40).optional().default(""),
  endDate: z.string().trim().max(40).optional().default(""),
  status: z
    .enum(["Ongoing", "Completed", "Current", "Expected"])
    .transform((v) => (v === "Completed" ? "Completed" : "Ongoing")),
  gpaOrGrade: z.string().trim().max(60).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  badgeText: z.string().trim().max(120).optional().default(""),
  iconKey: z.string().trim().max(40).optional().default("graduation-cap"),
  coverImageUrl: safeUrlSchema.optional().default(""),
  coverImagePublicId: z.string().trim().max(260).optional().default(""),
  isVisible: z.boolean().optional().default(true),
  achievements: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  description: z.string().trim().max(1000).optional().default(""),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(80),
  category: z.enum(SKILL_CATEGORIES),
  iconKey: z.string().trim().min(1).max(40).default("code"),
  iconUrl: safeUrlSchema.optional().default(""),
  iconPublicId: z.string().trim().max(260).optional().default(""),
  isVisible: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const projectSchema = z.object({
  title: z.string().trim().min(2, "Project title is required").max(140),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]+$/, "Slug can only contain lowercase letters, numbers, and hyphens")
    .optional(),
  summary: z.string().trim().min(10, "Project summary is required").max(400),
  description: z.string().trim().min(20, "Project description is required").max(5000),
  thumbnailUrl: safeUrlSchema.refine((v) => v.length > 0, "Project thumbnail is required"),
  thumbnailPublicId: z.string().trim().max(200).optional(),
  technologies: z.array(z.string().trim().min(1).max(50)).min(1, "Select at least one technology").max(20),
  githubUrl: safeUrlSchema.optional().default(""),
  liveDemoUrl: safeUrlSchema.optional().default(""),
  category: z.string().trim().min(2, "Category is required").max(60),
  completionDate: z.string().trim().min(2, "Completion date is required").max(40),
  featured: z.boolean().default(false),
  highlights: z.array(z.string().trim().min(1).max(240)).max(10).default([]),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const certificateSchema = z.object({
  name: z.string().trim().min(2, "Certificate name is required").max(160),
  issuingOrganization: z.string().trim().min(2, "Issuing organisation is required").max(140),
  issueDate: z.string().trim().min(2, "Issue date is required").max(40),
  credentialId: z.string().trim().max(120).optional().default(""),
  verificationUrl: safeUrlSchema.optional().default(""),
  fileUrl: safeUrlSchema.refine((v) => v.length > 0, "Certificate image or PDF is required"),
  filePublicId: z.string().trim().max(200).optional(),
  fileType: z.enum(["image", "pdf"]).default("image"),
  description: z.string().trim().max(600).optional().default(""),
  isVisible: z.boolean().optional().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const experienceSchema = z.object({
  title: z.string().trim().min(2, "Title is required").max(140),
  organization: z.string().trim().min(2, "Organization is required").max(140),
  type: z.enum(EXPERIENCE_TYPES),
  startDate: z.string().trim().min(2, "Start date is required").max(40),
  endDate: z.string().trim().min(2, "End date is required").max(40),
  isCurrent: z.boolean().default(false),
  location: z.string().trim().max(120).optional().default(""),
  description: z.string().trim().min(10, "Description is required").max(2000),
  highlights: z.array(z.string().trim().min(1).max(240)).max(10).default([]),
  imageUrl: safeUrlSchema.optional().default(""),
  imagePublicId: z.string().trim().max(200).optional().default(""),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const socialLinkSchema = z.object({
  platform: z.string().trim().min(1, "Platform is required").max(60),
  label: z.string().trim().min(1, "Label is required").max(100),
  url: safeUrlSchema.refine((v) => v.length > 0, "URL is required"),
  iconKey: z.string().trim().min(1).max(40).default("globe"),
  isPrimary: z.boolean().default(true),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const contactMessageSchema = z.object({
  fullName: z.string().trim().min(2, "Please enter your full name").max(120),
  email: z.string().trim().email("Please enter a valid email address").max(160),
  subject: z.string().trim().min(3, "Subject must be at least 3 characters").max(200),
  message: z.string().trim().min(10, "Message must be at least 10 characters").max(4000),
  website: z.string().max(0, "Spam check triggered").optional().default(""),
  submittedAt: z.number().optional(),
});

export const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(6, "Password must be at least 6 characters").max(128),
});

const hexColorSchema = z
  .string()
  .trim()
  .regex(/^#[0-9A-Fa-f]{6}$/, "Must be a valid 6-digit hex colour (e.g. #8B5CF6)");

const optionalHexSchema = z
  .union([z.literal(""), hexColorSchema])
  .optional()
  .default("");

const sectionResponsiveDeviceSchema = z.object({
  paddingY: z.string().trim().max(40).optional(),
  align: z.enum(["inherit", "left", "center", "right"]).optional(),
  headingScale: z.coerce.number().min(60).max(160).optional(),
  bodyScale: z.coerce.number().min(70).max(150).optional(),
  columns: z.coerce.number().int().min(1).max(4).optional(),
  imagePosition: z.string().trim().max(40).optional(),
  background: z.string().trim().max(160).optional(),
});

export const siteConfigSchema = z.object({
  appearance: z.object({
    themeMode: z.enum(["diagonal-split", "light-minimal", "dark-contrast"]),
    primaryColor: hexColorSchema,
    secondaryColor: hexColorSchema,
    surfaceColor: hexColorSchema,
    darkElevatedColor: hexColorSchema,
    accentColor: hexColorSchema,
    accentLightColor: hexColorSchema,
    fontFamily: z.enum(["plus-jakarta", "inter", "space-grotesk", "dm-sans"]),
    monoFont: z.enum(["jetbrains-mono", "fira-code"]),
    buttonStyle: z.enum(["pill", "rounded", "sharp"]),
    cardStyle: z.enum(["bordered", "elevated", "flat"]),
    sectionSpacing: z.enum(["compact", "comfortable", "spacious"]),
    heroBackgroundImageUrl: safeUrlSchema.default(""),
    aboutImageUrl: safeUrlSchema.default(""),
    extendedColors: z
      .object({
        backgroundColor: optionalHexSchema,
        cardBackground: optionalHexSchema,
        textColor: optionalHexSchema,
        headingColor: optionalHexSchema,
        mutedTextColor: optionalHexSchema,
        borderColor: optionalHexSchema,
        buttonBgColor: optionalHexSchema,
        buttonTextColor: optionalHexSchema,
        buttonHoverColor: optionalHexSchema,
        hoverColor: optionalHexSchema,
      })
      .optional(),
    backgroundOptions: z
      .object({
        type: z.enum(["solid", "gradient", "image"]).optional().default("solid"),
        gradient: z.string().trim().max(260).optional().default(""),
        imageUrl: safeUrlSchema.optional().default(""),
        position: z.string().trim().max(40).optional().default("center center"),
        scale: z.string().trim().max(30).optional().default("cover"),
        repeat: z
          .enum(["no-repeat", "repeat", "repeat-x", "repeat-y"])
          .optional()
          .default("no-repeat"),
        overlayColor: optionalHexSchema,
        overlayOpacity: z.coerce.number().min(0).max(100).optional().default(0),
        blur: z.coerce.number().min(0).max(32).optional().default(0),
      })
      .optional(),
    typography: z
      .object({
        headingFont: z
          .enum(["playfair", "plus-jakarta", "inter", "space-grotesk", "dm-sans"])
          .optional()
          .default("playfair"),
        bodySizeScale: z.coerce.number().min(75).max(140).optional().default(100),
        headingSizeScale: z.coerce.number().min(75).max(150).optional().default(100),
        headingWeight: z.enum(["600", "700", "800"]).optional().default("700"),
        lineHeight: z.enum(["compact", "normal", "relaxed"]).optional().default("normal"),
        letterSpacing: z.enum(["tight", "normal", "wide"]).optional().default("normal"),
        textAlign: z
          .enum(["inherit", "left", "center", "right"])
          .optional()
          .default("inherit"),
        tabletScale: z.coerce.number().min(75).max(120).optional().default(95),
        mobileScale: z.coerce.number().min(70).max(120).optional().default(90),
      })
      .optional(),
    buttonOptions: z
      .object({
        borderColor: optionalHexSchema,
        borderRadiusPx: z.coerce.number().min(0).max(48).optional(),
        size: z.enum(["sm", "md", "lg"]).optional().default("md"),
        paddingX: z.coerce.number().min(8).max(48).optional(),
        hoverEffect: z.enum(["lift", "glow", "none"]).optional().default("glow"),
        shadow: z.enum(["none", "soft", "strong"]).optional().default("soft"),
      })
      .optional(),
    cardOptions: z
      .object({
        borderColor: optionalHexSchema,
        borderRadiusPx: z.coerce.number().min(0).max(48).optional(),
        shadow: z.enum(["none", "soft", "strong"]).optional().default("soft"),
        paddingScale: z.enum(["compact", "normal", "spacious"]).optional().default("normal"),
        hoverAnimation: z.enum(["lift", "subtle", "none"]).optional().default("lift"),
        spacingScale: z.enum(["compact", "normal", "spacious"]).optional().default("normal"),
      })
      .optional(),
    layoutOptions: z
      .object({
        containerWidth: z
          .enum(["1280px", "1440px", "1680px", "100%"])
          .optional()
          .default("1680px"),
        contentAlign: z.enum(["inherit", "left", "center"]).optional().default("inherit"),
        gridColumns: z.coerce
          .number()
          .pipe(z.union([z.literal(2), z.literal(3), z.literal(4)]))
          .optional()
          .default(3),
        aboutImageTransform: imageTransformSchema.optional(),
      })
      .optional(),
  }),
  sections: z
    .array(
      z.object({
        key: z.enum(SECTION_KEYS),
        enabled: z.boolean(),
        order: z.number().int().min(0).max(50),
        eyebrow: z.string().trim().max(80).default(""),
        heading: z.string().trim().max(160).default(""),
        subtitle: z.string().trim().max(160).optional().default(""),
        description: z.string().trim().max(400).default(""),
        styleVariant: z.enum(["light", "subtle", "dark"]),
        backgroundColor: optionalHexSchema,
        backgroundImageUrl: safeUrlSchema.optional().default(""),
        backgroundGradient: z.string().trim().max(260).optional().default(""),
        backgroundPosition: z.string().trim().max(40).optional().default("center center"),
        backgroundSize: z.string().trim().max(30).optional().default("cover"),
        backgroundRepeat: z
          .enum(["no-repeat", "repeat", "repeat-x", "repeat-y"])
          .optional()
          .default("no-repeat"),
        overlayColor: optionalHexSchema,
        overlayOpacity: z.coerce.number().min(0).max(100).optional().default(0),
        backdropBlur: z.coerce.number().min(0).max(32).optional().default(0),
        paddingY: z.string().trim().max(30).optional().default(""),
        minHeight: z.string().trim().max(30).optional().default(""),
        containerWidth: z
          .enum(["default", "narrow", "wide", "full"])
          .optional()
          .default("default"),
        contentAlign: z
          .enum(["inherit", "left", "center", "right"])
          .optional()
          .default("inherit"),
        textColor: optionalHexSchema,
        headingColor: optionalHexSchema,
        accentColor: optionalHexSchema,
        headingSizeScale: z.coerce.number().min(60).max(160).optional(),
        bodySizeScale: z.coerce.number().min(70).max(150).optional(),
        responsive: z
          .object({
            desktop: sectionResponsiveDeviceSchema.optional(),
            tablet: sectionResponsiveDeviceSchema.optional(),
            mobile: sectionResponsiveDeviceSchema.optional(),
          })
          .optional(),
      })
    )
    .min(1),
  navigation: z.array(
    z.object({
      id: z.string().trim().min(1).max(40),
      label: z.string().trim().min(1).max(40),
      href: z.string().trim().min(1).max(160),
      enabled: z.boolean(),
      order: z.number().int().min(0).max(50),
    })
  ),
  seo: z.object({
    siteTitle: z.string().trim().min(2).max(120),
    siteDescription: z.string().trim().min(10).max(320),
    keywords: z.array(z.string().trim().min(1).max(50)).max(25),
    ogImageUrl: safeUrlSchema.default(""),
    faviconUrl: safeUrlSchema.default(""),
    logoUrl: safeUrlSchema.default(""),
  }),
  footer: z.object({
    tagline: z.string().trim().max(400).default(""),
    copyrightName: z.string().trim().max(120).default(""),
    showAdminLink: z.boolean().default(true),
    showBackToTop: z.boolean().default(true),
  }),
  visibility: z.object({
    siteVisible: z.boolean().default(true),
    maintenanceMode: z.boolean().default(false),
    maintenanceTitle: z.string().trim().min(2).max(120),
    maintenanceMessage: z.string().trim().min(5).max(500),
  }),
});

export const reorderSchema = z.object({
  collection: z.enum([
    "education",
    "skills",
    "projects",
    "certificates",
    "experience",
    "socialLinks",
  ]),
  orderedIds: z.array(z.string().trim().min(1)).min(1),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(6, "Current password is required"),
    newPassword: z
      .string()
      .min(8, "New password must be at least 8 characters")
      .max(128),
    confirmPassword: z.string().min(8),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "New passwords do not match",
    path: ["confirmPassword"],
  });

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().toLowerCase(),
  password: z.string().min(8).max(128),
  role: z.enum(ADMIN_ROLES),
  permissions: z.array(z.enum(ADMIN_PERMISSIONS)).min(1),
});

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),
  role: z.enum(ADMIN_ROLES).optional(),
  permissions: z.array(z.enum(ADMIN_PERMISSIONS)).min(1).optional(),
});

export function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}
