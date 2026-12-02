import { z } from "zod";
import {
  ADMIN_PERMISSIONS,
  ADMIN_ROLES,
  EDUCATION_STATUSES,
  EXPERIENCE_TYPES,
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
  floatingTechIcons: z.array(floatingTechIconSchema).max(10),
});

export const educationSchema = z.object({
  institution: z.string().trim().min(2, "Institution name is required").max(160),
  degree: z.string().trim().min(2, "Degree/programme is required").max(160),
  fieldOfStudy: z.string().trim().max(160).optional().default(""),
  startDate: z.string().trim().max(40).optional().default(""),
  endDate: z.string().trim().max(40).optional().default(""),
  status: z.enum(EDUCATION_STATUSES),
  gpaOrGrade: z.string().trim().max(60).optional().default(""),
  location: z.string().trim().max(120).optional().default(""),
  badgeText: z.string().trim().max(120).optional().default(""),
  iconKey: z.string().trim().max(40).optional().default("graduation-cap"),
  achievements: z.array(z.string().trim().min(1).max(240)).max(12).default([]),
  description: z.string().trim().max(1000).optional().default(""),
  order: z.coerce.number().int().min(0).max(999).default(0),
});

export const skillSchema = z.object({
  name: z.string().trim().min(1, "Skill name is required").max(80),
  category: z.enum(SKILL_CATEGORIES),
  iconKey: z.string().trim().min(1).max(40).default("code"),
  iconUrl: safeUrlSchema.optional().default(""),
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
  }),
  sections: z
    .array(
      z.object({
        key: z.enum(SECTION_KEYS),
        enabled: z.boolean(),
        order: z.number().int().min(0).max(50),
        eyebrow: z.string().trim().max(80).default(""),
        heading: z.string().trim().max(160).default(""),
        description: z.string().trim().max(400).default(""),
        styleVariant: z.enum(["light", "subtle", "dark"]),
        backgroundColor: z
          .union([z.literal(""), hexColorSchema])
          .optional()
          .default(""),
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
