import { describe, expect, it } from 'vitest';
import type { Category, Product } from '@/types';
import {
  getCategoryDescription,
  getCategoryLabel,
  getEnglishAttributes,
  getProductDescription,
  getProductTitle,
} from '@/utils/catalogDisplay';

const fold6: Product = {
  id: 'fold6',
  name: 'Samsung Galaxy Z Fold6 (256 Go)',
  slug: 'samsung-galaxy-z-fold6',
  sku: 'SAM-ZFOLD6-256',
  price: 1899900,
  description: 'Un écran AMOLED pliable pour le multitâche.',
  is_active: true,
  attributes: null,
  category_id: 'accessories',
  created_at: '2026-01-01T00:00:00Z',
  updated_at: '2026-01-01T00:00:00Z',
  images: [],
};

describe('catalog display copy', () => {
  it('uses English category names when API data is localized', () => {
    const category: Pick<Category, 'slug' | 'name'> = {
      slug: 'accessoires',
      name: 'Accessoires',
    };

    expect(getCategoryLabel(category)).toBe('Accessories');
    expect(
      getCategoryDescription({
        slug: 'accessoires',
        description: 'Claviers, souris, chargeurs MagSafe et accessoires officiels.',
      })
    ).toBe('Keyboards, mice, MagSafe chargers, and official accessories.');
  });

  it('uses curated English product names and descriptions instead of API copy', () => {
    expect(getProductTitle(fold6)).toBe('Samsung Galaxy Z Fold6 (256GB)');
    expect(getProductDescription(fold6)).toContain('foldable display');
    expect(getProductDescription(fold6)).not.toContain(fold6.description);
  });

  it('shows specific English descriptions for the newly featured products', () => {
    const macBookNeo: Product = {
      ...fold6,
      name: 'MacBook Neo',
      sku: 'VER-MACNEO',
      description: null,
    };

    expect(getProductDescription(macBookNeo)).toContain('portable design');
    expect(getProductDescription(macBookNeo)).not.toContain('considered addition');
  });

  it('normalizes corrupted French API specification labels and values', () => {
    expect(
      getEnglishAttributes({
        '??cran': '6,9" OLED',
        'M??moire': '16 Go unifi??e',
        Autonomie: "Jusqu'?? 30h",
      })
    ).toEqual({
      Display: '6,9" OLED',
      Memory: '16GB unified memory',
      'Battery life': 'Up to 30h',
    });
  });
});
