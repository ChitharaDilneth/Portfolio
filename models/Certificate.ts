import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface ICertificate extends Document {
  name: string;
  issuingOrganization: string;
  issueDate: string;
  credentialId?: string;
  verificationUrl?: string;
  fileUrl: string;
  filePublicId?: string;
  fileType: "image" | "pdf";
  description?: string;
  isVisible: boolean;
  order: number;
  createdBy?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const CertificateSchema = new Schema<ICertificate>(
  {
    name: { type: String, required: [true, "Certificate name is required"], trim: true, maxlength: 160 },
    issuingOrganization: {
      type: String,
      required: [true, "Issuing organisation is required"],
      trim: true,
      maxlength: 140,
    },
    issueDate: { type: String, required: [true, "Issue date is required"], trim: true, maxlength: 40 },
    credentialId: { type: String, trim: true, maxlength: 120 },
    verificationUrl: { type: String, trim: true, default: "" },
    fileUrl: { type: String, required: [true, "Certificate file or image URL is required"], trim: true },
    filePublicId: { type: String, trim: true },
    fileType: {
      type: String,
      enum: ["image", "pdf"],
      default: "image",
      required: true,
    },
    description: { type: String, trim: true, maxlength: 600 },
    isVisible: { type: Boolean, default: true },
    order: { type: Number, default: 0 },
    createdBy: { type: Schema.Types.ObjectId, ref: "Admin" },
  },
  { timestamps: true }
);

CertificateSchema.index({ order: 1, createdAt: -1 });

const existingCertificateModel = mongoose.models.Certificate as
  | Model<ICertificate>
  | undefined;
if (
  existingCertificateModel &&
  !existingCertificateModel.schema.path("isVisible")
) {
  mongoose.deleteModel("Certificate");
}

export const Certificate: Model<ICertificate> =
  mongoose.models.Certificate || mongoose.model<ICertificate>("Certificate", CertificateSchema);
