import mongoose, { Schema, type Document } from "mongoose"

export interface IKYC extends Document {
  merchantId: string
  upiId: string
  storeImage?: string
  status: "pending" | "approved" | "rejected"
  submittedAt: Date
  updatedAt: Date
}

const KYCSchema: Schema = new Schema(
  {
    merchantId: {
      type: String,
      required: true,
      unique: true,
      index: true,
    },
    upiId: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    storeImage: {
      type: String,
      trim: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
      required: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
      required: true,
    },
  },
  {
    timestamps: true,
  },
)

KYCSchema.index({ merchantId: 1 })

export const KYC = mongoose.models.KYC || mongoose.model<IKYC>("KYC", KYCSchema)
