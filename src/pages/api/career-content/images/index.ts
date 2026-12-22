import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import CareerSectionImage from '@/lib/models/CareerSectionImage';
import { v2 as cloudinary } from 'cloudinary';

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

const VALID_SECTIONS = new Set(['career_opportunities', 'recruitment_process']);

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();

  try {
    if (req.method === 'GET') {
      const { section } = req.query;
      const filter: Record<string, string> = {};
      if (typeof section === 'string' && VALID_SECTIONS.has(section)) {
        filter.section = section;
      }

      const images = await CareerSectionImage.find(filter).sort({ displayOrder: 1, createdAt: 1 });
      return res.status(200).json({ success: true, data: images });
    }

    if (req.method === 'POST') {
      const { section, image, imagePublicId, title, displayOrder } = req.body;

      if (!section || !VALID_SECTIONS.has(section)) {
        return res.status(400).json({
          success: false,
          message: 'Valid section (career_opportunities or recruitment_process) is required.',
        });
      }

      if (!image || !imagePublicId) {
        return res.status(400).json({
          success: false,
          message: 'Image URL and public ID are required.',
        });
      }

      const created = await CareerSectionImage.create({
        section,
        image,
        imagePublicId,
        title: title || '',
        displayOrder: typeof displayOrder === 'number' ? displayOrder : 0,
      });

      return res.status(201).json({ success: true, data: created });
    }

    if (req.method === 'DELETE') {
      const { id } = req.query;

      if (!id || typeof id !== 'string') {
        return res.status(400).json({ success: false, message: 'Image ID is required' });
      }

      const item = await CareerSectionImage.findById(id);
      if (!item) {
        return res.status(404).json({ success: false, message: 'Image not found' });
      }

      if (item.imagePublicId) {
        try {
          await cloudinary.uploader.destroy(item.imagePublicId);
        } catch (err) {
          console.error('Failed to delete image from Cloudinary:', err);
        }
      }

      await CareerSectionImage.findByIdAndDelete(id);
      return res.status(200).json({ success: true, message: 'Image deleted successfully' });
    }

    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error: any) {
    console.error('Career section images API error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
