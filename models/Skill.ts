import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { SKILL_CATEGORIES, type SkillCategory } from "@/types/portfolio";

export interface ISkill extends Document {
  name: string;
  category: SkillCategory;
  iconKey: string;
  iconUrl?: string;
  iconPublicId?: string;
  isVisible: boolean;
  order: number;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SkillSchema = new Schema<ISkill>(
  {
    name: {
      type: String,
      required: [true, "Skill name is required"],
      trim: true,
      maxlength: [80, "Skill name cannot exceed 80 characters"],
    },
    category: {
      type: String,
      enum: SKILL_CATEGORIES,
      required: [true, "Skill category is required"],
    },
    iconKey: {
      type: String,
      required: [true, "Icon key is required"],
      trim: true,
      default: "code",
    },
    iconUrl: {
      type: String,
      trim: true,
      default: "",
    },
    iconPublicId: {
      type: String,
      trim: true,
      default: "",
    },
    isVisible: {
      type: Boolean,
      default: true,
    },
    order: {
      type: Number,
      default: 0,
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },
  },
  { timestamps: true }
);

SkillSchema.index({ category: 1, order: 1, name: 1 });

export const Skill: Model<ISkill> =
  mongoose.models.Skill || mongoose.model<ISkill>("Skill", SkillSchema);
