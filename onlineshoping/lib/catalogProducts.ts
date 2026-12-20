export interface CatalogProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  tryon_type?: string | null;
  try_on_type?: string | null;
}

interface RawCustomProduct {
  id?: string;
  name: string;
  description?: string;
  price: number | string;
  image?: string;
  image_url?: string;
  category?: string;
  slug: string;
  tryon_type?: string | null;
  try_on_type?: string | null;
}

/**
 * Merges API products with admin-created items saved in localStorage,
 * deduplicating by id or slug while preserving custom items first.
 */
export function mergeCatalogProducts(apiProducts: CatalogProduct[]): CatalogProduct[] {
  const normalizedApi = apiProducts.map((item) => ({
    ...item,
    price: Number(item.price) || 0,
    image_url: item.image_url || '',
  }));

  if (typeof window === 'undefined') {
    return normalizedApi;
  }

  try {
    const localSaved = localStorage.getItem('custom_admin_products');
    if (!localSaved) {
      return normalizedApi;
    }

    const customItems: RawCustomProduct[] = JSON.parse(localSaved);
    if (!Array.isArray(customItems) || customItems.length === 0) {
      return normalizedApi;
    }

    const mappedCustom: CatalogProduct[] = customItems.map((item) => ({
      id: item.id || item.slug,
      name: item.name,
      description: item.description || `${item.name} - Available in store.`,
      price: Number(item.price) || 0,
      image_url: item.image || item.image_url || '',
      category: item.category || 'General',
      slug: item.slug,
      tryon_type: item.tryon_type || 'none',
      try_on_type: item.try_on_type || item.tryon_type || 'none',
    }));

    const merged = [...mappedCustom, ...normalizedApi];
    return merged.filter(
      (item, index, self) =>
        index === self.findIndex((t) => t.id === item.id || t.slug === item.slug)
    );
  } catch (err) {
    console.warn('Failed reading custom_admin_products from localStorage:', err);
    return normalizedApi;
  }
}

/**
 * Fetches catalog products from /api/products and merges local admin additions.
 */
export async function loadCatalogProducts(): Promise<CatalogProduct[]> {
  const res = await fetch('/api/products');
  if (!res.ok) {
    throw new Error('Failed to fetch products');
  }
  const data: CatalogProduct[] = await res.json();
  return mergeCatalogProducts(Array.isArray(data) ? data : []);
}
