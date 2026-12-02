import mongoose, { Document, Model, Schema } from "mongoose";

export interface IMessage extends Document {
  fullName: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  ipHash?: string;
  createdAt: Date;
  updatedAt: Date;
}

const MessageSchema = new Schema<IMessage>(
  {
    fullName: { type: String, required: [true, "Full name is required"], trim: true, maxlength: 120 },
    email: {
      type: String,
      required: [true, "Email address is required"],
      trim: true,
      lowercase: true,
      match: [/^\S+@\S+\.\S+$/, "Please provide a valid email address"],
    },
    subject: { type: String, required: [true, "Subject is required"], trim: true, maxlength: 200 },
    message: { type: String, required: [true, "Message is required"], trim: true, maxlength: 4000 },
    isRead: { type: Boolean, default: false },
    ipHash: { type: String, select: false },
  },
  { timestamps: true }
);

MessageSchema.index({ createdAt: -1, isRead: 1 });

export const Message: Model<IMessage> =
  mongoose.models.Message || mongoose.model<IMessage>("Message", MessageSchema);
