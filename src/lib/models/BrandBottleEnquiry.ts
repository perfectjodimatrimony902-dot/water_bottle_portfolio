import mongoose, { Document, Model, Schema } from "mongoose";

export type BrandBottleEnquiryStatus = "new" | "contacted" | "closed";

export interface IBrandBottleEnquiry extends Document {
  name: string;
  email: string;
  phone: string;
  company: string;
  quantity: number;
  category: "premium" | "mineral";
  variantLabel: string;
  size: string;
  perBox: number;
  pricePerBox: number;
  brandName: string;
  labelColor: string;
  orientation: "upright" | "rotated";
  logoUrl?: string;
  logoFileName?: string;
  message: string;
  status: BrandBottleEnquiryStatus;
  createdAt: Date;
  updatedAt: Date;
}

const BrandBottleEnquirySchema = new Schema<IBrandBottleEnquiry>(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 254 },
    phone: { type: String, required: true, trim: true, maxlength: 40 },
    company: { type: String, trim: true, maxlength: 160, default: "" },
    quantity: { type: Number, required: true, min: 500 },
    category: { type: String, enum: ["premium", "mineral"], required: true },
    variantLabel: { type: String, required: true, trim: true, maxlength: 80 },
    size: { type: String, required: true, trim: true, maxlength: 30 },
    perBox: { type: Number, required: true, min: 1 },
    pricePerBox: { type: Number, required: true, min: 0 },
    brandName: { type: String, trim: true, maxlength: 24, default: "" },
    labelColor: { type: String, required: true, match: /^#[0-9a-fA-F]{6}$/ },
    orientation: { type: String, enum: ["upright", "rotated"], required: true },
    logoUrl: { type: String, trim: true },
    logoFileName: { type: String, trim: true, maxlength: 255 },
    message: { type: String, trim: true, maxlength: 1000, default: "" },
    status: { type: String, enum: ["new", "contacted", "closed"], default: "new" },
  },
  { timestamps: true }
);

BrandBottleEnquirySchema.index({ status: 1, createdAt: -1 });

const BrandBottleEnquiry: Model<IBrandBottleEnquiry> =
  mongoose.models.BrandBottleEnquiry ||
  mongoose.model<IBrandBottleEnquiry>("BrandBottleEnquiry", BrandBottleEnquirySchema);

export default BrandBottleEnquiry;
