import type { NextApiRequest, NextApiResponse } from 'next';
import connectDB from '@/lib/mongodb';
import BottleProduct from '@/lib/models/BottleProduct';

const DEFAULT_BOTTLES = [
  {
    category: 'premium' as const,
    variantLabel: 'Classic Navy',
    size: '1L',
    perBox: 12,
    pricePerBox: 180,
    mrp: 20,
    capColor: '#04356e',
    accentColor: '#04356e',
    displayOrder: 1,
    isActive: true,
  },
  {
    category: 'premium' as const,
    variantLabel: 'Classic Navy',
    size: '500ml',
    perBox: 24,
    pricePerBox: 200,
    mrp: 10,
    capColor: '#04356e',
    accentColor: '#04356e',
    displayOrder: 2,
    isActive: true,
  },
  {
    category: 'premium' as const,
    variantLabel: 'Classic Navy',
    size: '250ml',
    perBox: 40,
    pricePerBox: 210,
    mrp: 7,
    capColor: '#04356e',
    accentColor: '#04356e',
    displayOrder: 3,
    isActive: true,
  },
  {
    category: 'premium' as const,
    variantLabel: 'Royal Blue',
    size: '1L',
    perBox: 12,
    pricePerBox: 180,
    mrp: 20,
    capColor: '#0752a6',
    accentColor: '#0752a6',
    displayOrder: 4,
    isActive: true,
  },
  {
    category: 'premium' as const,
    variantLabel: 'Royal Blue',
    size: '500ml',
    perBox: 24,
    pricePerBox: 200,
    mrp: 10,
    capColor: '#0752a6',
    accentColor: '#0752a6',
    displayOrder: 5,
    isActive: true,
  },
  {
    category: 'premium' as const,
    variantLabel: 'Royal Blue',
    size: '250ml',
    perBox: 40,
    pricePerBox: 210,
    mrp: 7,
    capColor: '#0752a6',
    accentColor: '#0752a6',
    displayOrder: 6,
    isActive: true,
  },
  {
    category: 'mineral' as const,
    variantLabel: 'Olen Mineral',
    size: '1L',
    perBox: 12,
    pricePerBox: 165,
    mrp: 20,
    capColor: '#18a5df',
    accentColor: '#0752a6',
    displayOrder: 7,
    isActive: true,
  },
  {
    category: 'mineral' as const,
    variantLabel: 'Olen Mineral',
    size: '500ml',
    perBox: 24,
    pricePerBox: 185,
    mrp: 10,
    capColor: '#18a5df',
    accentColor: '#0752a6',
    displayOrder: 8,
    isActive: true,
  },
  {
    category: 'mineral' as const,
    variantLabel: 'Olen Mineral',
    size: '250ml',
    perBox: 40,
    pricePerBox: 195,
    mrp: 7,
    capColor: '#18a5df',
    accentColor: '#0752a6',
    displayOrder: 9,
    isActive: true,
  },
];

let seedPromise: Promise<void> | null = null;

async function ensureDefaultBottles() {
  if (!seedPromise) {
    seedPromise = (async () => {
      const count = await BottleProduct.countDocuments();
      if (count === 0) {
        await BottleProduct.insertMany(DEFAULT_BOTTLES);
      }
    })().finally(() => {
      seedPromise = null;
    });
  }
  await seedPromise;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  try {
    await connectDB();

    if (req.method === 'GET') {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
      const includeInactive = req.query.includeInactive === 'true';

      await ensureDefaultBottles();

      const filter = includeInactive ? {} : { isActive: true };
      const bottles = await BottleProduct.find(filter).sort({ displayOrder: 1, createdAt: 1 });
      return res.status(200).json({ success: true, data: bottles });
    }

    if (req.method === 'POST') {
      const {
        category,
        variantLabel,
        size,
        perBox,
        pricePerBox,
        mrp,
        capColor,
        accentColor,
        displayOrder,
        isActive,
      } = req.body || {};

      if (!variantLabel || !size || perBox === undefined || pricePerBox === undefined) {
        return res.status(400).json({
          success: false,
          message: 'Variant name, size, bottles per box, and rate per box are required.',
        });
      }

      const created = await BottleProduct.create({
        category: category === 'mineral' ? 'mineral' : 'premium',
        variantLabel: String(variantLabel).trim(),
        size: String(size).trim(),
        perBox: Number(perBox),
        pricePerBox: Number(pricePerBox),
        mrp: mrp !== undefined && mrp !== '' ? Number(mrp) : 0,
        capColor: capColor || '#0752a6',
        accentColor: accentColor || '#0752a6',
        displayOrder: displayOrder !== undefined ? Number(displayOrder) : 0,
        isActive: isActive !== undefined ? Boolean(isActive) : true,
      });

      return res.status(201).json({ success: true, data: created });
    }

    return res.status(405).json({ success: false, message: 'Method not allowed' });
  } catch (error: any) {
    console.error('[api/bottles] Error:', error);
    return res.status(500).json({
      success: false,
      message: error?.message || 'Internal server error',
    });
  }
}
