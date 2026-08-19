import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { FALLBACK_PRODUCTS, Product } from '../route';

export type { Product };

/**
 * Data-fetching function querying Supabase products table by slug with fallback.
 */
async function fetchProductBySlug(slug: string): Promise<Product | null> {
  try {
    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('slug', slug)
      .maybeSingle();

    if (!error && data) {
      return data as Product;
    }
  } catch (err) {
    console.error('Error fetching product by slug from Supabase, using fallback:', err);
  }

  // Fallback lookup if Supabase table is empty or product not yet seeded in DB
  const fallbackProduct = FALLBACK_PRODUCTS.find(
    (p) => p.slug.toLowerCase() === slug.toLowerCase() || p.id === slug
  );

  return fallbackProduct || null;
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> | { slug: string } }
) {
  try {
    const resolvedParams = await params;
    const { slug } = resolvedParams;

    if (!slug) {
      return NextResponse.json(
        { error: 'Slug parameter is required' },
        { status: 400 }
      );
    }

    const product = await fetchProductBySlug(slug);

    if (!product) {
      return NextResponse.json(
        { error: 'Product not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(product, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Failed to fetch product details' },
      { status: 500 }
    );
  }
}
