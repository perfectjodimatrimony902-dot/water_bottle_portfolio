import mongoose, { Schema, Model, Document } from 'mongoose';

export type CareerImageSection = 'career_opportunities' | 'recruitment_process';

export interface ICareerSectionImage extends Document {
  section: CareerImageSection;
  image: string;
  imagePublicId: string;
  title?: string;
  displayOrder: number;
  createdAt: Date;
  updatedAt: Date;
}

const CareerSectionImageSchema = new Schema<ICareerSectionImage>(
  {
    section: {
      type: String,
      required: [true, 'Section is required'],
      enum: {
        values: ['career_opportunities', 'recruitment_process'],
        message: '{VALUE} is not a valid career image section',
      },
    },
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
      maxlength: [200, 'Title cannot exceed 200 characters'],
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

CareerSectionImageSchema.index({ section: 1, displayOrder: 1, createdAt: 1 });

const CareerSectionImage: Model<ICareerSectionImage> =
  mongoose.models.CareerSectionImage ||
  mongoose.model<ICareerSectionImage>('CareerSectionImage', CareerSectionImageSchema);

export default CareerSectionImage;
