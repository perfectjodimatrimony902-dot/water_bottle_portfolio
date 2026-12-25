import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IBottleProduct extends Document {
  category: 'premium' | 'mineral';
  variantLabel: string;
  size: string;
  perBox: number;
  pricePerBox: number;
  mrp?: number;
  capColor: string;
  accentColor: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const BottleProductSchema = new Schema<IBottleProduct>(
  {
    category: {
      type: String,
      enum: ['premium', 'mineral'],
      required: [true, 'Category is required'],
      default: 'premium',
    },
    variantLabel: {
      type: String,
      required: [true, 'Variant name is required'],
      trim: true,
    },
    size: {
      type: String,
      required: [true, 'Size is required'],
      trim: true,
    },
    perBox: {
      type: Number,
      required: [true, 'Bottles per box is required'],
      min: [1, 'Bottles per box must be at least 1'],
    },
    pricePerBox: {
      type: Number,
      required: [true, 'Rate per box is required'],
      min: [0, 'Rate per box cannot be negative'],
    },
    mrp: {
      type: Number,
      min: [0, 'MRP cannot be negative'],
      default: 0,
    },
    capColor: {
      type: String,
      trim: true,
      default: '#0752a6',
    },
    accentColor: {
      type: String,
      trim: true,
      default: '#0752a6',
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const BottleProduct: Model<IBottleProduct> =
  mongoose.models.BottleProduct ||
  mongoose.model<IBottleProduct>('BottleProduct', BottleProductSchema);

export default BottleProduct;
