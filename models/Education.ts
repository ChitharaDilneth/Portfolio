import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type { EducationStatus } from "@/types/portfolio";

export interface IEducation extends Document {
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
  isVisible: boolean;
  achievements: string[];
  description?: string;
  order: number;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const EducationSchema = new Schema<IEducation>(
  {
    institution: { type: String, required: [true, "Institution name is required"], trim: true, maxlength: 160 },
    degree: { type: String, default: "", trim: true, maxlength: 160 },
    fieldOfStudy: { type: String, trim: true, maxlength: 160 },
    startDate: { type: String, default: "", trim: true, maxlength: 40 },
    endDate: { type: String, default: "", trim: true, maxlength: 40 },
    status: {
      type: String,
      enum: ["Ongoing", "Completed", "Current", "Expected"],
      required: [true, "Academic status is required"],
      default: "Ongoing",
    },
    gpaOrGrade: { type: String, trim: true, maxlength: 60 },
    location: { type: String, trim: true, maxlength: 120 },
    badgeText: { type: String, default: "", trim: true, maxlength: 120 },
    iconKey: { type: String, default: "graduation-cap", trim: true, maxlength: 40 },
    coverImageUrl: { type: String, default: "", trim: true, maxlength: 500 },
    coverImagePublicId: { type: String, default: "", trim: true, maxlength: 260 },
    isVisible: { type: Boolean, default: true },
    achievements: { type: [String], default: [] },
    description: { type: String, trim: true, maxlength: 1000 },
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

EducationSchema.index({ order: 1, createdAt: -1 });

const existingEducationModel = mongoose.models.Education as
  | Model<IEducation>
  | undefined;
const existingStatusEnum = (
  existingEducationModel?.schema.path("status") as
    | { enumValues?: string[] }
    | undefined
)?.enumValues;
if (
  existingEducationModel &&
  (!existingEducationModel.schema.path("coverImageUrl") ||
    !existingEducationModel.schema.path("coverImagePublicId") ||
    !existingEducationModel.schema.path("isVisible") ||
    !existingStatusEnum?.includes("Ongoing"))
) {
  mongoose.deleteModel("Education");
}

export const Education: Model<IEducation> =
  mongoose.models.Education || mongoose.model<IEducation>("Education", EducationSchema);
