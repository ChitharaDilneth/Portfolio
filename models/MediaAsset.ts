import mongoose, { Document, Model, Schema, Types } from "mongoose";
import {
  MEDIA_CATEGORIES,
  type ImageTransformSettings,
  type MediaCategory,
} from "@/types/portfolio";

export interface IMediaAsset extends Document {
  title: string;
  altText?: string;
  url: string;
  publicId: string;
  originalUrl: string;
  originalPublicId?: string;
  folder?: string;
  category: MediaCategory;
  fileType: "image" | "pdf";
  resourceType?: "image" | "raw";
  format?: string;
  mimeType?: string;
  fileHash?: string;
  bytes: number;
  width?: number;
  height?: number;
  storage: "cloudinary" | "local";
  transformSettings?: ImageTransformSettings;
  metadata?: Record<string, unknown>;
  uploadedBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ImageTransformSchema = new Schema<ImageTransformSettings>(
  {
    aspectPreset: {
      type: String,
      enum: ["free", "1:1", "4:5", "16:9", "3:2"],
      default: "free",
    },
    cropX: { type: Number, default: 0 },
    cropY: { type: Number, default: 0 },
    cropWidth: { type: Number, default: 100 },
    cropHeight: { type: Number, default: 100 },
    zoom: { type: Number, default: 1 },
    rotation: { type: Number, default: 0 },
    flipX: { type: Boolean, default: false },
    flipY: { type: Boolean, default: false },
    objectFit: {
      type: String,
      enum: ["cover", "contain", "fill"],
      default: "cover",
    },
    focalX: { type: Number, default: 50 },
    focalY: { type: Number, default: 50 },
    objectPosition: { type: String, default: "50% 50%", trim: true },
    scale: { type: Number, default: 1 },
  },
  { _id: false }
);

const MediaAssetSchema = new Schema<IMediaAsset>(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    altText: { type: String, default: "", trim: true, maxlength: 240 },
    url: { type: String, required: true, trim: true },
    publicId: { type: String, required: true, trim: true },
    originalUrl: { type: String, required: true, trim: true },
    originalPublicId: { type: String, default: "", trim: true },
    folder: { type: String, default: "portfolio/general", trim: true },
    category: {
      type: String,
      enum: MEDIA_CATEGORIES,
      default: "other",
    },
    fileType: { type: String, enum: ["image", "pdf"], default: "image" },
    resourceType: { type: String, enum: ["image", "raw"], default: "image" },
    format: { type: String, default: "", trim: true },
    mimeType: { type: String, default: "", trim: true },
    fileHash: { type: String, default: "", trim: true },
    bytes: { type: Number, default: 0 },
    width: { type: Number },
    height: { type: Number },
    storage: { type: String, enum: ["cloudinary", "local"], default: "local" },
    transformSettings: { type: ImageTransformSchema, default: undefined },
    metadata: { type: Schema.Types.Mixed, default: undefined },
    uploadedBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

MediaAssetSchema.index({ category: 1, createdAt: -1 });
MediaAssetSchema.index({ folder: 1, createdAt: -1 });
MediaAssetSchema.index({ fileHash: 1, folder: 1 });
MediaAssetSchema.index({ url: 1 });

const existingMediaAssetModel = mongoose.models.MediaAsset as
  | Model<IMediaAsset>
  | undefined;
const existingMediaCategoryEnum = (
  existingMediaAssetModel?.schema.path("category") as
    | { enumValues?: string[] }
    | undefined
)?.enumValues;
if (
  existingMediaAssetModel &&
  (!existingMediaAssetModel.schema.path("folder") ||
    !existingMediaAssetModel.schema.path("fileHash") ||
    !existingMediaCategoryEnum?.includes("education"))
) {
  mongoose.deleteModel("MediaAsset");
}

export const MediaAsset: Model<IMediaAsset> =
  mongoose.models.MediaAsset ||
  mongoose.model<IMediaAsset>("MediaAsset", MediaAssetSchema);
