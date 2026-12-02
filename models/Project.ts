import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface IProject extends Document {
  title: string;
  slug: string;
  summary: string;
  description: string;
  thumbnailUrl: string;
  thumbnailPublicId?: string;
  technologies: string[];
  skillRefs?: Types.ObjectId[];
  githubUrl?: string;
  liveDemoUrl?: string;
  category: string;
  completionDate: string;
  featured: boolean;
  highlights: string[];
  order: number;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ProjectSchema = new Schema<IProject>(
  {
    title: { type: String, required: [true, "Project title is required"], trim: true, maxlength: 140 },
    slug: {
      type: String,
      required: [true, "Project slug is required"],
      unique: true,
      lowercase: true,
      trim: true,
    },
    summary: { type: String, required: [true, "Project summary is required"], trim: true, maxlength: 400 },
    description: { type: String, required: [true, "Project description is required"], trim: true, maxlength: 5000 },
    thumbnailUrl: { type: String, required: [true, "Project thumbnail is required"], trim: true },
    thumbnailPublicId: { type: String, trim: true },
    technologies: {
      type: [String],
      required: [true, "At least one technology is required"],
      validate: {
        validator: (v: string[]) => Array.isArray(v) && v.length > 0,
        message: "At least one technology is required",
      },
    },
    skillRefs: [{ type: Schema.Types.ObjectId, ref: "Skill" }],
    githubUrl: { type: String, trim: true, default: "" },
    liveDemoUrl: { type: String, trim: true, default: "" },
    category: { type: String, required: [true, "Project category is required"], trim: true, maxlength: 60 },
    completionDate: { type: String, required: [true, "Completion date is required"], trim: true, maxlength: 40 },
    featured: { type: Boolean, default: false },
    highlights: { type: [String], default: [] },
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

ProjectSchema.index({ featured: -1, order: 1, createdAt: -1 });
ProjectSchema.index({ category: 1 });

export const Project: Model<IProject> =
  mongoose.models.Project || mongoose.model<IProject>("Project", ProjectSchema);
