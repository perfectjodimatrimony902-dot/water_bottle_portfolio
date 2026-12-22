import mongoose, { Schema, Model, Document } from 'mongoose';

export interface ILearnBeyondWork extends Document {
  image: string;
  imagePublicId: string;
  title?: string;
  displayOrder?: number;
  createdAt: Date;
  updatedAt: Date;
}

const LearnBeyondWorkSchema = new Schema<ILearnBeyondWork>(
  {
    image: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    imagePublicId: {
      type: String,
      required: [true, 'Cloudinary public ID is required'],
      trim: true,
    },
    title: {
      type: String,
      trim: true,
    },
    displayOrder: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

const LearnBeyondWork: Model<ILearnBeyondWork> =
  mongoose.models.LearnBeyondWork || mongoose.model<ILearnBeyondWork>('LearnBeyondWork', LearnBeyondWorkSchema);

export default LearnBeyondWork;
