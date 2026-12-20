export type TryOnCategoryType = 'face' | 'none';

export interface TryOnProductInput {
  tryon_type?: string | null;
  try_on_type?: string | null;
  tryOnType?: string | null;
  category?: string | null;
  slug?: string | null;
  name?: string | null;
}

/**
 * Normalizes product try-on category type.
 * Returns 'face' ONLY for Sunglasses & Eyewear products.
 * Returns 'none' for all other standard e-commerce items.
 */
export function getTryOnCategoryType(
  product: TryOnProductInput | null | undefined
): TryOnCategoryType {
  if (!product) return 'none';

  const raw = (
    product.tryon_type ||
    product.try_on_type ||
    product.tryOnType ||
    ''
  )
    .toLowerCase()
    .trim();

  if (raw === 'none') return 'none';

  const text = `${product.name || ''} ${product.slug || ''} ${product.category || ''}`.toLowerCase();

  // Only Eyewear / Sunglasses / Glasses feature AI Virtual Try-On
  if (
    raw === 'face' ||
    raw === 'sunglasses' ||
    raw === 'glasses' ||
    raw === 'eyewear' ||
    text.includes('sunglasses') ||
    text.includes('glasses') ||
    text.includes('eyewear') ||
    text.includes('wayfarer') ||
    text.includes('aviator') ||
    text.includes('cat-eye') ||
    text.includes('spectacles') ||
    text.includes('visor shield')
  ) {
    return 'face';
  }

  return 'none';
}

/**
 * Checks whether a product supports AI Glasses Try-On.
 */
export function isTryOnSupported(
  product: TryOnProductInput | null | undefined
): boolean {
  return getTryOnCategoryType(product) === 'face';
}

/**
 * Get human-readable label for AI Virtual Try-On CTA.
 */
export function getTryOnButtonText(
  product: TryOnProductInput | null | undefined
): string {
  return '✨ AI Glasses Virtual Try-On';
}
