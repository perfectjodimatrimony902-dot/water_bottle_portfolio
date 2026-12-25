import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const { email, password } = req.body || {};
    const expectedEmail = (process.env.ADMIN_EMAIL || '').trim().toLowerCase();
    const expectedPassword = process.env.ADMIN_PASSWORD || '';

    if (!expectedEmail || !expectedPassword) {
      return res.status(500).json({
        success: false,
        message: 'Admin credentials are not configured in .env',
      });
    }

    if (
      !email ||
      !password ||
      String(email).trim().toLowerCase() !== expectedEmail ||
      String(password) !== expectedPassword
    ) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Verify database connectivity on admin login
    const mongooseInstance = await connectDB();

    return res.status(200).json({
      success: true,
      user: {
        email: expectedEmail,
      },
      database: {
        connected: mongooseInstance.connection.readyState === 1,
        name: mongooseInstance.connection.name,
      },
    });
  } catch (error: any) {
    console.error('[api/admin/login] Error:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'Database connection failed during login',
    });
  }
}
