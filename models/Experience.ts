import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { EXPERIENCE_TYPES, type ExperienceType } from "@/types/portfolio";

export interface IExperience extends Document {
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
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ExperienceSchema = new Schema<IExperience>(
  {
    title: { type: String, required: [true, "Role or activity title is required"], trim: true, maxlength: 140 },
    organization: { type: String, required: [true, "Organization name is required"], trim: true, maxlength: 140 },
    type: {
      type: String,
      enum: EXPERIENCE_TYPES,
      required: [true, "Experience type is required"],
    },
    startDate: { type: String, required: [true, "Start date is required"], trim: true, maxlength: 40 },
    endDate: { type: String, required: [true, "End date is required"], trim: true, maxlength: 40 },
    isCurrent: { type: Boolean, default: false },
    location: { type: String, trim: true, maxlength: 120 },
    description: { type: String, required: [true, "Description is required"], trim: true, maxlength: 2000 },
    highlights: { type: [String], default: [] },
    imageUrl: { type: String, trim: true, default: "" },
    imagePublicId: { type: String, trim: true, default: "" },
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

ExperienceSchema.index({ order: 1, createdAt: -1 });

export const Experience: Model<IExperience> =
  mongoose.models.Experience || mongoose.model<IExperience>("Experience", ExperienceSchema);
