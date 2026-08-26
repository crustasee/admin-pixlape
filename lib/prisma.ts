// lib/prisma.ts - Safe Database & Data Access Layer

export interface DigitalAssetRecord {
  id: string;
  title: string;
  description?: string | null;
  fileFormat: string;
  price: number;
  badge?: 'free' | 'paid' | 'premium';
  categories?: string[];
  createdAt: Date;
  updatedAt: Date;
}

// In-memory runtime persistence fallback for admin demo & server actions
class MemoryDatabase {
  private assets: DigitalAssetRecord[] = [];

  constructor() {
    // Seed initial records
    this.assets = [
      {
        id: 'asset-1',
        title: 'PixelForge App',
        description: 'Native retro pixel editor for desktop with real-time export.',
        fileFormat: 'ZIP',
        price: 0,
        badge: 'free',
        categories: ['APPS'],
        createdAt: new Date('2026-08-01'),
        updatedAt: new Date('2026-08-01'),
      },
      {
        id: 'asset-2',
        title: 'VaultBrush Pack',
        description: '300+ custom halftone & pixel brushes for Procreate & Photoshop.',
        fileFormat: 'PSD',
        price: 0,
        badge: 'free',
        categories: ['BRUSH'],
        createdAt: new Date('2026-08-10'),
        updatedAt: new Date('2026-08-10'),
      },
      {
        id: 'asset-3',
        title: 'PixGrid Icon Set',
        description: 'Pixel-perfect UI icon collection with SVG and Figma vector sets.',
        fileFormat: 'ZIP',
        price: 19.99,
        badge: 'premium',
        categories: ['ICON'],
        createdAt: new Date('2026-08-15'),
        updatedAt: new Date('2026-08-15'),
      },
    ];
  }

  get digitalAsset() {
    return {
      findMany: async () => [...this.assets],
      findUnique: async ({ where }: { where: { id: string } }) =>
        this.assets.find((a) => a.id === where.id) || null,
      create: async ({ data }: { data: Omit<DigitalAssetRecord, 'id' | 'createdAt' | 'updatedAt'> }) => {
        const newRecord: DigitalAssetRecord = {
          id: `asset-${Date.now()}`,
          ...data,
          createdAt: new Date(),
          updatedAt: new Date(),
        };
        this.assets.unshift(newRecord);
        return newRecord;
      },
      delete: async ({ where }: { where: { id: string } }) => {
        const idx = this.assets.findIndex((a) => a.id === where.id);
        if (idx !== -1) {
          const removed = this.assets.splice(idx, 1)[0];
          return removed;
        }
        return null;
      },
    };
  }
}

const globalForDb = globalThis as unknown as {
  prisma: MemoryDatabase | undefined;
};

export const prisma = globalForDb.prisma ?? new MemoryDatabase();

if (process.env.NODE_ENV !== 'production') {
  globalForDb.prisma = prisma;
}

export default prisma;
