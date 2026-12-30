import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import Service, { IService } from '@/lib/models/Service';
import redis from '@/lib/redis';
import { resolveUniqueSlug, validateServicePayload } from '@/lib/service-validation';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  await connectDB();

  try {
    console.log(`API ${req.method} /api/services`);
    
    if (req.method === 'GET') {
      console.log('Fetching all services...');
      
      // Check Redis cache first
      const cacheKey = 'services:all'
      if (redis) {
        try {
          const cached = await redis.get(cacheKey)
          if (cached) {
            const cachedServices = typeof cached === 'string' ? JSON.parse(cached) : cached;
            if (Array.isArray(cachedServices)) {
              console.log('Serving services from Redis cache')
              return res.status(200).json({ success: true, data: cachedServices, fromCache: true })
            }
            console.error('Invalid services cache payload; refreshing from database')
          }
        } catch (cacheError) {
          console.error('Redis cache read error:', cacheError)
          // Continue without cache if Redis fails
        }
      }

      const services = await Service.find({}).sort({ createdAt: -1 });
      
      // Store in Redis cache for 5 minutes
      if (redis) {
        try {
          await redis.set(cacheKey, JSON.stringify(services), { ex: 300 })
          console.log('Services cached in Redis')
        } catch (cacheError) {
          console.error('Redis cache write error:', cacheError)
        }
      }

      console.log(`Found ${services.length} services`);
      return res.status(200).json({ success: true, data: services });
    }

    if (req.method === 'POST') {
      console.log('Creating service with body:', req.body);

      const validation = validateServicePayload(req.body);
      if (!validation.ok) {
        return res.status(400).json({ success: false, message: validation.message });
      }

      const { title, image, points, slug, description, category, icon, imagePublicId } = validation.data;
      const uniqueSlug = await resolveUniqueSlug(title, slug);

      const service = await Service.create({
        title,
        slug: uniqueSlug,
        description,
        icon,
        category,
        points,
        image,
        imagePublicId,
      });

      console.log('Service created successfully:', service);
      
      // Invalidate cache
      if (redis) {
        try {
          await redis.del('services:all')
          console.log('Services cache invalidated')
        } catch (cacheError) {
          console.error('Redis cache invalidation error:', cacheError)
        }
      }
      
      return res.status(201).json({ success: true, data: service });
    }

    console.log(`Method ${req.method} not allowed`);
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error: any) {
    console.error('API error:', error);
    if (error.code === 11000) {
      return res.status(400).json({ success: false, message: 'Slug already exists' });
    }
    return res.status(500).json({ success: false, message: error.message || 'Internal server error' });
  }
}
