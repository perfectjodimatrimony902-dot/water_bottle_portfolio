import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import BottleProduct from '@/lib/models/BottleProduct';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;
  if (!id || typeof id !== 'string') {
    return res.status(400).json({ success: false, message: 'Invalid bottle ID' });
  }

  try {
    await connectDB();

    if (req.method === 'PUT') {
      const updates: Record<string, any> = {};
      const fields = [
        'category',
        'variantLabel',
        'size',
        'perBox',
        'pricePerBox',
        'mrp',
        'capColor',
        'accentColor',
        'displayOrder',
        'isActive',
      ];
      for (const f of fields) {
        if (req.body[f] !== undefined) {
          if (['perBox', 'pricePerBox', 'mrp', 'displayOrder'].includes(f)) {
            updates[f] = Number(req.body[f]);
          } else if (f === 'isActive') {
            updates[f] = Boolean(req.body[f]);
          } else {
            updates[f] = typeof req.body[f] === 'string' ? req.body[f].trim() : req.body[f];
          }
        }
      }

      const updated = await BottleProduct.findByIdAndUpdate(id, updates, {
        new: true,
        runValidators: true,
      });

      if (!updated) {
        return res.status(404).json({ success: false, message: 'Bottle product not found' });
      }
      return res.status(200).json({ success: true, data: updated });
    }

    if (req.method === 'DELETE') {
      const deleted = await BottleProduct.findByIdAndDelete(id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Bottle product not found' });
      }
      return res.status(200).json({ success: true, message: 'Bottle product deleted' });
    }

    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error: any) {
    console.error('[api/bottles/[id]] Error:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'Internal server error',
    });
  }
}
