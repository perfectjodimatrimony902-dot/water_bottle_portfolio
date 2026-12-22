import mongoose, { Schema, Model, Document } from 'mongoose';

export interface IAboutStatistics extends Document {
  icon: string;
  number: string;
  suffix: string;
  label: string;
  displayOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const AboutStatisticsSchema = new Schema<IAboutStatistics>(
  {
    icon: {
      type: String,
      required: [true, 'Icon is required'],
      trim: true,
    },
    number: {
      type: String,
      required: [true, 'Number is required'],
      trim: true,
      maxlength: [50, 'Number cannot exceed 50 characters'],
    },
    suffix: {
      type: String,
      required: [true, 'Suffix is required'],
      trim: true,
      maxlength: [10, 'Suffix cannot exceed 10 characters'],
    },
    label: {
      type: String,
      required: [true, 'Label is required'],
      trim: true,
      maxlength: [100, 'Label cannot exceed 100 characters'],
    },
    displayOrder: {
      type: Number,
      required: [true, 'Display order is required'],
      default: 0,
    },
    isActive: {
      type: Boolean,
      required: [true, 'Active status is required'],
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

// Prevent model overwrite during hot reload in development
const AboutStatistics: Model<IAboutStatistics> =
  mongoose.models.AboutStatistics || mongoose.model<IAboutStatistics>('AboutStatistics', AboutStatisticsSchema);

export default AboutStatistics;
