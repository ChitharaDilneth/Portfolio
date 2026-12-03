import mongoose, { Document, Model, Schema, Types } from "mongoose";
import {
  SECTION_KEYS,
  type AppearanceSettings,
  type FooterSettings,
  type NavItemConfig,
  type SectionLayoutConfig,
  type SeoSettings,
  type SiteConfigPayload,
  type VisibilitySettings,
} from "@/types/portfolio";

export interface ISiteSettings extends Document {
  appearance: AppearanceSettings;
  sections: SectionLayoutConfig[];
  navigation: NavItemConfig[];
  seo: SeoSettings;
  footer: FooterSettings;
  visibility: VisibilitySettings;
  draft?: SiteConfigPayload | null;
  hasUnpublishedChanges: boolean;
  publishedAt: Date;
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AppearanceSchema = new Schema<AppearanceSettings>(
  {
    themeMode: {
      type: String,
      enum: ["diagonal-split", "light-minimal", "dark-contrast"],
      default: "diagonal-split",
    },
    primaryColor: { type: String, default: "#111111" },
    secondaryColor: { type: String, default: "#FFFFFF" },
    surfaceColor: { type: String, default: "#F8F8FA" },
    darkElevatedColor: { type: String, default: "#292929" },
    accentColor: { type: String, default: "#8B5CF6" },
    accentLightColor: { type: String, default: "#C4B5FD" },
    fontFamily: {
      type: String,
      enum: ["plus-jakarta", "inter", "space-grotesk", "dm-sans"],
      default: "plus-jakarta",
    },
    monoFont: {
      type: String,
      enum: ["jetbrains-mono", "fira-code"],
      default: "jetbrains-mono",
    },
    buttonStyle: {
      type: String,
      enum: ["pill", "rounded", "sharp"],
      default: "pill",
    },
    cardStyle: {
      type: String,
      enum: ["bordered", "elevated", "flat"],
      default: "bordered",
    },
    sectionSpacing: {
      type: String,
      enum: ["compact", "comfortable", "spacious"],
      default: "comfortable",
    },
    heroBackgroundImageUrl: { type: String, default: "" },
    aboutImageUrl: { type: String, default: "" },
    extendedColors: { type: Schema.Types.Mixed, default: undefined },
    backgroundOptions: { type: Schema.Types.Mixed, default: undefined },
    typography: { type: Schema.Types.Mixed, default: undefined },
    buttonOptions: { type: Schema.Types.Mixed, default: undefined },
    cardOptions: { type: Schema.Types.Mixed, default: undefined },
    layoutOptions: { type: Schema.Types.Mixed, default: undefined },
  },
  { _id: false }
);

const SectionLayoutSchema = new Schema<SectionLayoutConfig>(
  {
    key: { type: String, enum: SECTION_KEYS, required: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, required: true },
    eyebrow: { type: String, default: "", trim: true },
    heading: { type: String, default: "", trim: true },
    subtitle: { type: String, default: "", trim: true },
    description: { type: String, default: "", trim: true },
    styleVariant: {
      type: String,
      enum: ["light", "subtle", "dark"],
      default: "light",
    },
    backgroundColor: { type: String, default: "", trim: true },
    backgroundImageUrl: { type: String, default: "", trim: true },
    backgroundGradient: { type: String, default: "", trim: true },
    backgroundPosition: { type: String, default: "", trim: true },
    backgroundSize: { type: String, default: "", trim: true },
    backgroundRepeat: { type: String, default: "no-repeat", trim: true },
    overlayColor: { type: String, default: "", trim: true },
    overlayOpacity: { type: Number },
    backdropBlur: { type: Number },
    paddingY: { type: String, default: "", trim: true },
    minHeight: { type: String, default: "", trim: true },
    containerWidth: { type: String, default: "default", trim: true },
    contentAlign: { type: String, default: "inherit", trim: true },
    textColor: { type: String, default: "", trim: true },
    headingColor: { type: String, default: "", trim: true },
    accentColor: { type: String, default: "", trim: true },
    headingSizeScale: { type: Number },
    bodySizeScale: { type: Number },
    responsive: { type: Schema.Types.Mixed, default: undefined },
  },
  { _id: false }
);

const NavItemSchema = new Schema<NavItemConfig>(
  {
    id: { type: String, required: true, trim: true },
    label: { type: String, required: true, trim: true },
    href: { type: String, required: true, trim: true },
    enabled: { type: Boolean, default: true },
    order: { type: Number, required: true },
  },
  { _id: false }
);

const SeoSchema = new Schema<SeoSettings>(
  {
    siteTitle: { type: String, default: "Personal Career Portfolio", trim: true },
    siteDescription: {
      type: String,
      default:
        "Modern personal career portfolio showcasing technical skills, academic achievements, projects, and experience.",
      trim: true,
    },
    keywords: { type: [String], default: [] },
    ogImageUrl: { type: String, default: "", trim: true },
    faviconUrl: { type: String, default: "", trim: true },
    logoUrl: { type: String, default: "", trim: true },
  },
  { _id: false }
);

const FooterSchema = new Schema<FooterSettings>(
  {
    tagline: { type: String, default: "", trim: true },
    copyrightName: { type: String, default: "", trim: true },
    showAdminLink: { type: Boolean, default: true },
    showBackToTop: { type: Boolean, default: true },
  },
  { _id: false }
);

const VisibilitySchema = new Schema<VisibilitySettings>(
  {
    siteVisible: { type: Boolean, default: true },
    maintenanceMode: { type: Boolean, default: false },
    maintenanceTitle: {
      type: String,
      default: "Portfolio Currently Updating",
      trim: true,
    },
    maintenanceMessage: {
      type: String,
      default:
        "This portfolio is undergoing scheduled content updates. Please check back shortly.",
      trim: true,
    },
  },
  { _id: false }
);

const SiteConfigDraftSchema = new Schema<SiteConfigPayload>(
  {
    appearance: { type: AppearanceSchema, required: true },
    sections: { type: [SectionLayoutSchema], default: [] },
    navigation: { type: [NavItemSchema], default: [] },
    seo: { type: SeoSchema, required: true },
    footer: { type: FooterSchema, required: true },
    visibility: { type: VisibilitySchema, required: true },
  },
  { _id: false }
);

const SiteSettingsSchema = new Schema<ISiteSettings>(
  {
    appearance: { type: AppearanceSchema, required: true },
    sections: { type: [SectionLayoutSchema], default: [] },
    navigation: { type: [NavItemSchema], default: [] },
    seo: { type: SeoSchema, required: true },
    footer: { type: FooterSchema, required: true },
    visibility: { type: VisibilitySchema, required: true },
    draft: { type: SiteConfigDraftSchema, default: null },
    hasUnpublishedChanges: { type: Boolean, default: false },
    publishedAt: { type: Date, default: () => new Date() },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

export const SiteSettings: Model<ISiteSettings> =
  mongoose.models.SiteSettings ||
  mongoose.model<ISiteSettings>("SiteSettings", SiteSettingsSchema);
