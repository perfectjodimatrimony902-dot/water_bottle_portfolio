import mongoose, { Schema, Model, Document } from 'mongoose';



export interface IGallery extends Document {

  title?: string;

  imageUrl: string;

  imagePublicId?: string;

  description?: string;

  category?: string;

  createdAt: Date;

  updatedAt: Date;

}



const GallerySchema = new Schema<IGallery>(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, 'Image URL is required'],
      trim: true,
    },
    imagePublicId: {
      type: String,
      trim: true,
    },
    description: {
      type: String,
      trim: true,
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);



// Prevent model overwrite issues while ensuring updated schema is picked up during development
if (mongoose.models && mongoose.models.Gallery) {
  delete mongoose.models.Gallery;
}

const Gallery: Model<IGallery> = mongoose.models.Gallery || mongoose.model<IGallery>('Gallery', GallerySchema);

export default Gallery;

