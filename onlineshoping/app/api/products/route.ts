import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  stock?: number;
}

export const FALLBACK_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Minimalist Leather Watch',
    description:
      'A timeless analog timepiece featuring a genuine leather strap and scratch-resistant sapphire crystal glass.',
    price: 149.99,
    image_url:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    category: 'Accessories',
    slug: 'minimalist-leather-watch',
  },
  {
    id: 'prod-2',
    name: 'Wireless Noise-Canceling Headphones',
    description:
      'Immersive audio experience with active noise cancellation, 30-hour battery life, and ultra-soft memory foam earcups.',
    price: 299.0,
    image_url:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'wireless-noise-canceling-headphones',
  },
  {
    id: 'prod-3',
    name: 'Ergonomic Mechanical Keyboard',
    description:
      'Custom tactile switches, customizable RGB backlighting, and an anodized aluminum frame for high-performance typing.',
    price: 129.5,
    image_url:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'ergonomic-mechanical-keyboard',
  },
  {
    id: 'prod-4',
    name: 'Classic Sunglasses',
    description:
      'UV400 protected polarized lenses housed in a lightweight, durable acetate frame.',
    price: 85.0,
    image_url:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
    category: 'Accessories',
    slug: 'classic-sunglasses',
  },
  {
    id: 'prod-5',
    name: 'Smart Fitness Tracker',
    description:
      'Track your heart rate, sleep metrics, workout routines, and daily activity with 7-day battery life.',
    price: 99.99,
    image_url:
      'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'smart-fitness-tracker',
  },
  {
    id: 'prod-6',
    name: 'Premium Canvas Backpack',
    description:
      'Water-resistant heavy-duty canvas backpack with padded 15-inch laptop compartment and leather accents.',
    price: 110.0,
    image_url:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
    category: 'Bags',
    slug: 'premium-canvas-backpack',
  },
  {
    id: 'prod-7',
    name: 'Portable Bluetooth Speaker',
    description:
      'Compact IPX7 waterproof wireless speaker delivering 360-degree sound with deep bass.',
    price: 79.95,
    image_url:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'portable-bluetooth-speaker',
  },
  {
    id: 'prod-8',
    name: 'Stainless Steel Water Bottle',
    description:
      'Double-wall vacuum insulated flask that keeps beverages cold for up to 24 hours or hot for 12 hours.',
    price: 34.99,
    image_url:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
    category: 'Home & Kitchen',
    slug: 'stainless-steel-water-bottle',
  },
];

/**
 * Data-fetching function querying Supabase products table with fallback.
 */
async function fetchProducts(
  search?: string | null,
  category?: string | null
): Promise<Product[]> {
  try {
    let query = supabase.from('products').select('*');

    if (category && category.trim() !== '') {
      query = query.ilike('category', category.trim());
    }

    if (search && search.trim() !== '') {
      const searchQuery = `%${search.trim()}%`;
      query = query.or(`name.ilike.${searchQuery},description.ilike.${searchQuery}`);
    }

    const { data, error } = await query;

    if (!error && data && data.length > 0) {
      return data as Product[];
    }
  } catch (err) {
    console.error('Error fetching products from Supabase, using fallback:', err);
  }

  // Fallback to local products array if Supabase table is empty or error
  let products = [...FALLBACK_PRODUCTS];

  if (category && category.trim() !== '') {
    const categoryQuery = category.toLowerCase().trim();
    products = products.filter(
      (p) => p.category.toLowerCase() === categoryQuery
    );
  }

  if (search && search.trim() !== '') {
    const searchQuery = search.toLowerCase().trim();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(searchQuery) ||
        p.description.toLowerCase().includes(searchQuery)
    );
  }

  return products;
}

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const search = searchParams.get('search');
    const category = searchParams.get('category');

    const products = await fetchProducts(search, category);

    return NextResponse.json(products, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch products' },
      { status: 500 }
    );
  }
}
