import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface ISocialLink extends Document {
  platform: string;
  label: string;
  url: string;
  iconKey: string;
  isPrimary: boolean;
  order: number;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const SocialLinkSchema = new Schema<ISocialLink>(
  {
    platform: { type: String, required: [true, "Platform name is required"], trim: true, maxlength: 60 },
    label: { type: String, required: [true, "Display label is required"], trim: true, maxlength: 100 },
    url: { type: String, required: [true, "URL is required"], trim: true, maxlength: 400 },
    iconKey: { type: String, required: [true, "Icon key is required"], trim: true, default: "globe" },
    isPrimary: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

SocialLinkSchema.index({ order: 1 });

export const SocialLink: Model<ISocialLink> =
  mongoose.models.SocialLink || mongoose.model<ISocialLink>("SocialLink", SocialLinkSchema);
