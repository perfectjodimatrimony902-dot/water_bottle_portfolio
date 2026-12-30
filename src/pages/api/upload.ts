import type { NextApiRequest, NextApiResponse } from 'next';
import { v2 as cloudinary } from 'cloudinary';
import { randomUUID } from 'crypto';
import { mkdir, unlink, writeFile } from 'fs/promises';
import path from 'path';

// Configure Cloudinary
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
  secure: true,
});

export const config = {
  api: {
    bodyParser: {
      sizeLimit: '15mb',
    },
  },
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'DELETE') {
    try {
      const { publicId } = req.query;
      
      if (!publicId || typeof publicId !== 'string') {
        return res.status(400).json({ success: false, message: 'Public ID is required' });
      }

      if (publicId.startsWith('local:')) {
        const fileName = publicId.slice('local:'.length);
        if (!/^[0-9a-f-]+\.(jpg|png|webp)$/.test(fileName)) {
          return res.status(400).json({ success: false, message: 'Invalid local image ID' });
        }

        const uploadDirectory = path.join(process.cwd(), 'public', 'uploads');
        const filePath = path.join(uploadDirectory, fileName);
        if (!filePath.startsWith(`${uploadDirectory}${path.sep}`)) {
          return res.status(400).json({ success: false, message: 'Invalid local image path' });
        }

        try {
          await unlink(filePath);
        } catch (error) {
          if ((error as NodeJS.ErrnoException).code !== 'ENOENT') throw error;
        }
        return res.status(200).json({ success: true, message: 'Image deleted successfully' });
      }

      console.log('Attempting to delete Cloudinary image:', publicId);

      // Delete from Cloudinary
      const result = await cloudinary.uploader.destroy(publicId);
      
      console.log('Cloudinary delete result:', result);

      if (result.result === 'ok' || result.result === 'not found') {
        return res.status(200).json({ success: true, message: 'Image deleted successfully' });
      } else {
        return res.status(500).json({ success: false, message: 'Failed to delete image' });
      }
    } catch (error: any) {
      console.error('Delete error:', error);
      return res.status(500).json({ success: false, message: error.message || 'Delete failed' });
    }
  }

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { file, fileName, mimeType } = req.body;

    if (typeof file !== 'string' || typeof fileName !== 'string' || typeof mimeType !== 'string') {
      return res.status(400).json({ success: false, message: 'Image file, file name, and MIME type are required.' });
    }

    const mimeTypes: Record<string, string> = {
      'image/jpeg': 'jpg',
      'image/jpg': 'jpg',
      'image/png': 'png',
      'image/webp': 'webp',
    };
    const extension = mimeTypes[mimeType];
    if (!extension) {
      return res.status(400).json({ success: false, message: 'Invalid file type. Only JPG, PNG, and WebP are allowed.' });
    }

    const base64Match = file.match(/^data:image\/[a-zA-Z0-9.+-]+;base64,([A-Za-z0-9+/]+={0,2})$/);
    if (!base64Match) {
      return res.status(400).json({ success: false, message: 'Invalid image data.' });
    }

    const buffer = Buffer.from(base64Match[1], 'base64');
    if (buffer.length === 0 || buffer.length > 10 * 1024 * 1024) {
      return res.status(400).json({ success: false, message: 'Image must be smaller than 10MB.' });
    }

    const hasCloudinaryConfig =
      process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET &&
      process.env.CLOUDINARY_CLOUD_NAME.trim().toLowerCase() !== 'root';

    if (hasCloudinaryConfig) {
      try {
        const result = await new Promise<{ secure_url: string; public_id: string }>((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: 'khm-uploads',
              resource_type: 'image',
              allowed_formats: ['jpg', 'jpeg', 'png', 'webp'],
              transformation: [{ quality: 'auto', fetch_format: 'auto' }],
            },
            (error, uploadResult) => {
              if (error) reject(error);
              else if (!uploadResult) reject(new Error('Cloudinary returned no upload result'));
              else resolve(uploadResult as { secure_url: string; public_id: string });
            }
          );
          uploadStream.end(buffer);
        });

        return res.status(200).json({ success: true, filePath: result.secure_url, publicId: result.public_id });
      } catch (error) {
        console.error('Cloudinary upload failed; using local image storage:', error);
      }
    }

    const uploadDirectory = path.join(process.cwd(), 'public', 'uploads');
    const localFileName = `${randomUUID()}.${extension}`;
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, localFileName), buffer, { flag: 'wx' });

    return res.status(200).json({
      success: true,
      filePath: `/uploads/${localFileName}`,
      publicId: `local:${localFileName}`,
      storage: 'local',
    });
  } catch (error: any) {
    console.error('Upload error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Upload failed' });
  }
}
