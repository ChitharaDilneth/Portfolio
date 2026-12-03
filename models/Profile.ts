import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type {
  AboutCardData,
  AboutSectionConfig,
  FloatingTechIcon,
  ImageTransformSettings,
} from "@/types/portfolio";

export interface IProfile extends Document {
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
  updatedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const AboutCardSchema = new Schema<AboutCardData>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    highlights: { type: [String], default: [] },
    iconKey: { type: String, default: "", trim: true },
    isVisible: { type: Boolean, default: true },
  },
  { _id: false }
);

const FloatingTechIconSchema = new Schema<FloatingTechIcon>(
  {
    name: { type: String, required: true, trim: true },
    iconKey: { type: String, required: true, trim: true },
  },
  { _id: false }
);

const ProfileSchema = new Schema<IProfile>(
  {
    fullName: { type: String, required: [true, "Full name is required"], trim: true, maxlength: 120 },
    initials: { type: String, required: [true, "Initials are required"], trim: true, maxlength: 8 },
    title: { type: String, required: [true, "Professional title is required"], trim: true, maxlength: 160 },
    greeting: { type: String, default: "Hi, I am", trim: true, maxlength: 60 },
    shortBio: { type: String, required: [true, "Short bio is required"], trim: true, maxlength: 500 },
    profileImageUrl: { type: String, default: "/images/profile-placeholder.svg", trim: true },
    profileImagePublicId: { type: String, trim: true },
    profileImageTransform: { type: Schema.Types.Mixed, default: undefined },
    cvUrl: { type: String, default: "", trim: true },
    location: { type: String, required: [true, "Location is required"], trim: true, maxlength: 120 },
    availabilityStatus: { type: String, required: [true, "Availability status is required"], trim: true, maxlength: 160 },
    email: {
      type: String,
      required: [true, "Contact email is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email"],
    },
    aboutHeading: { type: String, default: "About Me", trim: true, maxlength: 120 },
    aboutBio: { type: String, required: [true, "Personal biography is required"], trim: true, maxlength: 2500 },
    aboutShowExtendedDetails: { type: Boolean, default: false },
    aboutEducationSummary: { type: String, default: "", trim: true, maxlength: 1000 },
    aboutAmbitions: { type: String, default: "", trim: true, maxlength: 1000 },
    aboutInterests: { type: [String], default: [] },
    aboutStrengths: { type: [String], default: [] },
    aboutGoals: { type: String, default: "", trim: true, maxlength: 1000 },
    focusAreasCard: { type: AboutCardSchema, required: true },
    academicsCard: { type: AboutCardSchema, required: true },
    careerPhilosophyCard: { type: AboutCardSchema, required: true },
    aboutCards: { type: [AboutCardSchema], default: undefined },
    aboutConfig: { type: Schema.Types.Mixed, default: undefined },
    floatingTechIcons: { type: [FloatingTechIconSchema], default: [] },
    updatedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

export const Profile: Model<IProfile> =
  mongoose.models.Profile || mongoose.model<IProfile>("Profile", ProfileSchema);
