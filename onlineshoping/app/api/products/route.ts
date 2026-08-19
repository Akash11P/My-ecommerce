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

/**
 * Data-fetching function querying Supabase products table.
 */
async function fetchProducts(
  search?: string | null,
  category?: string | null
): Promise<Product[]> {
  let query = supabase.from('products').select('*');

  if (category && category.trim() !== '') {
    query = query.ilike('category', category.trim());
  }

  if (search && search.trim() !== '') {
    const searchQuery = `%${search.trim()}%`;
    query = query.or(`name.ilike.${searchQuery},description.ilike.${searchQuery}`);
  }

  const { data, error } = await query;

  if (error) {
    console.error('Error fetching products from Supabase:', error);
    throw error;
  }

  return (data as Product[]) || [];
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
