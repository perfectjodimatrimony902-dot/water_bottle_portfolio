import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IProcessOverview extends Document {
  imageUrl: string;
  publicId: string;
  createdAt: Date;
  updatedAt: Date;
}

const ProcessOverviewSchema = new Schema<IProcessOverview>(
  {
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    publicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite during hot reload in development
const ProcessOverview: Model<IProcessOverview> =
  mongoose.models.ProcessOverview || mongoose.model<IProcessOverview>('ProcessOverview', ProcessOverviewSchema);

export default ProcessOverview;
