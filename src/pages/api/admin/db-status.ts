import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'GET') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    const mongooseInstance = await connectDB();
    const connected = mongooseInstance.connection.readyState === 1;
    const dbName = mongooseInstance.connection.name;
    const collections = mongooseInstance.connection.db
      ? await mongooseInstance.connection.db.listCollections().toArray()
      : [];

    return res.status(200).json({
      success: true,
      connected,
      dbName,
      collectionsCount: collections.length,
    });
  } catch (error: any) {
    console.error('[api/admin/db-status] Error:', error);
    return res.status(500).json({
      success: false,
      connected: false,
      message: error?.message || 'Database unavailable',
    });
  }
}
