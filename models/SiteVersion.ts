import mongoose, { Document, Model, Schema, Types } from "mongoose";
import type { SiteConfigPayload } from "@/types/portfolio";

export interface ISiteVersion extends Document {
  versionNumber: number;
  description: string;
  changedFields: string[];
  publishedBy?: Types.ObjectId;
  publishedByName: string;
  publishedByEmail: string;
  previousConfig: SiteConfigPayload;
  publishedConfig: SiteConfigPayload;
  createdAt: Date;
  updatedAt: Date;
}

const SiteVersionSchema = new Schema<ISiteVersion>(
  {
    versionNumber: { type: Number, required: true, unique: true },
    description: { type: String, default: "Published configuration snapshot", trim: true, maxlength: 300 },
    changedFields: { type: [String], default: [] },
    publishedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
    publishedByName: { type: String, default: "Administrator", trim: true },
    publishedByEmail: { type: String, default: "", trim: true },
    previousConfig: { type: Schema.Types.Mixed, required: true },
    publishedConfig: { type: Schema.Types.Mixed, required: true },
  },
  { timestamps: true }
);

SiteVersionSchema.index({ versionNumber: -1, createdAt: -1 });

export const SiteVersion: Model<ISiteVersion> =
  mongoose.models.SiteVersion ||
  mongoose.model<ISiteVersion>("SiteVersion", SiteVersionSchema);
