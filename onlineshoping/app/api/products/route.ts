import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export type TryOnType = 'face' | 'none';

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  stock?: number;
  tryon_type?: TryOnType;
  try_on_type?: string | null;
  try_on_overlay_url?: string | null;
}

const WAYFARER_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.5))"><path d="M 80,60 L 260,60 C 265,110 245,175 175,180 C 100,185 75,120 80,60 Z" fill="#0f172a" opacity="0.95"/><path d="M 340,60 L 520,60 C 525,120 495,185 425,180 C 350,175 335,110 340,60 Z" fill="#0f172a" opacity="0.95"/><path d="M 40,50 C 150,45 250,55 268,60 C 280,63 295,78 300,78 C 305,78 320,63 332,60 C 350,55 450,45 560,50 C 575,65 570,85 550,85 C 525,85 528,68 495,68 C 440,68 355,75 345,78 C 330,83 318,105 300,105 C 282,105 270,83 255,78 C 245,75 160,68 105,68 C 72,68 75,85 50,85 C 30,85 25,65 40,50 Z" fill="#090d16"/><path d="M 262,65 Q 300,55 338,65 Q 300,78 262,65 Z" fill="#090d16"/></g></svg>'
)}`;

const AVIATOR_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.5))"><path d="M 100,50 Q 300,38 500,50" fill="none" stroke="#eab308" stroke-width="6"/><path d="M 95,65 Q 260,55 260,75 Q 260,165 185,195 Q 100,185 85,130 Q 80,80 95,65 Z" fill="#334155" opacity="0.85"/><path d="M 95,65 Q 260,55 260,75 Q 260,165 185,195 Q 100,185 85,130 Q 80,80 95,65 Z" fill="none" stroke="#eab308" stroke-width="5"/><path d="M 505,65 Q 340,55 340,75 Q 340,165 415,195 Q 500,185 515,130 Q 520,80 505,65 Z" fill="#334155" opacity="0.85"/><path d="M 505,65 Q 340,55 340,75 Q 340,165 415,195 Q 500,185 515,130 Q 520,80 505,65 Z" fill="none" stroke="#eab308" stroke-width="5"/></g></svg>'
)}`;

const ROUND_GOLD_SUNGLASSES_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.5))"><circle cx="170" cy="120" r="70" fill="#0f172a" stroke="#eab308" stroke-width="8"/><circle cx="430" cy="120" r="70" fill="#0f172a" stroke="#eab308" stroke-width="8"/><line x1="240" y1="120" x2="360" y2="120" stroke="#eab308" stroke-width="8"/><line x1="60" y1="110" x2="100" y2="110" stroke="#eab308" stroke-width="8"/><line x1="500" y1="110" x2="540" y2="110" stroke="#eab308" stroke-width="8"/></g></svg>'
)}`;

const CATEYE_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.5))"><path d="M 40,40 C 140,55 250,60 262,68 C 270,72 250,175 175,185 C 100,185 70,120 40,40 Z" fill="#0f172a" opacity="0.95"/><path d="M 30,30 C 140,50 250,55 268,65 C 275,80 255,190 175,195 C 90,195 60,125 30,30 Z" fill="none" stroke="#1e1b4b" stroke-width="14"/><path d="M 560,40 C 460,55 350,60 338,68 C 330,72 350,175 425,185 C 500,185 530,120 560,40 Z" fill="#0f172a" opacity="0.95"/><path d="M 570,30 C 460,50 350,55 332,65 C 325,80 345,190 425,195 C 510,195 540,125 570,30 Z" fill="none" stroke="#1e1b4b" stroke-width="14"/><path d="M 262,68 Q 300,58 338,68" fill="none" stroke="#1e1b4b" stroke-width="12"/></g></svg>'
)}`;

const SPORT_SHIELD_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.5))"><path d="M 50,55 Q 300,35 550,55 C 570,95 540,165 460,175 C 380,185 300,125 300,125 C 300,125 220,185 140,175 C 60,165 30,95 50,55 Z" fill="#3b82f6" opacity="0.85"/><path d="M 40,48 Q 300,28 560,48" fill="none" stroke="#0f172a" stroke-width="14"/><path d="M 285,115 Q 300,100 315,115 L 320,135 Q 300,140 280,135 Z" fill="#1e293b"/></g></svg>'
)}`;

const CLEAR_CRYSTAL_SVG = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 240" width="600" height="240"><g filter="drop-shadow(0px 6px 6px rgba(0,0,0,0.3))"><path d="M 70,55 L 270,55 C 275,120 250,190 175,190 C 95,190 65,125 70,55 Z" fill="none" stroke="#cbd5e1" stroke-width="14"/><path d="M 330,55 L 530,55 C 535,125 505,190 425,190 C 350,190 325,120 330,55 Z" fill="none" stroke="#cbd5e1" stroke-width="14"/><path d="M 262,65 Q 300,55 338,65 Q 300,78 262,65 Z" fill="#cbd5e1"/></g></svg>'
)}`;

export const FALLBACK_PRODUCTS: Product[] = [
  // --- EYEWEAR & SUNGLASSES (WITH AI VIRTUAL TRY-ON) ---
  {
    id: 'prod-1',
    name: 'Classic Black Wayfarer Sunglasses',
    description:
      'Iconic black wayfarer frames featuring UV400 polarized dark lenses and durable acetate craftsmanship.',
    price: 89.0,
    image_url:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
    category: 'Sunglasses',
    slug: 'classic-black-wayfarer',
    tryon_type: 'face',
    try_on_type: 'sunglasses',
    try_on_overlay_url: WAYFARER_SVG,
  },
  {
    id: 'prod-2',
    name: 'Designer Gold Round Sunglasses',
    description:
      'Retro-inspired round frame sunglasses featuring 18K gold-plated titanium rims and dark polarized lenses.',
    price: 135.0,
    image_url:
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=60',
    category: 'Sunglasses',
    slug: 'designer-gold-round-sunglasses',
    tryon_type: 'face',
    try_on_type: 'sunglasses',
    try_on_overlay_url: ROUND_GOLD_SUNGLASSES_SVG,
  },
  {
    id: 'prod-3',
    name: 'Aviator Gold Polarized Sunglasses',
    description:
      'Classic teardrop aviators with double bridge gold frame design and anti-glare scratch resistant lenses.',
    price: 125.0,
    image_url:
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800&auto=format&fit=crop&q=60',
    category: 'Sunglasses',
    slug: 'aviator-gold-polarized',
    tryon_type: 'face',
    try_on_type: 'sunglasses',
    try_on_overlay_url: AVIATOR_SVG,
  },
  {
    id: 'prod-4',
    name: 'Modern Acetate Cat-Eye Frames',
    description:
      'Elegant cat-eye silhouette designed for modern style, featuring blue-light filtering clear prescription lenses.',
    price: 95.0,
    image_url:
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=800&auto=format&fit=crop&q=60',
    category: 'Eyeglasses',
    slug: 'modern-acetate-cat-eye',
    tryon_type: 'face',
    try_on_type: 'glasses',
    try_on_overlay_url: CATEYE_SVG,
  },
  {
    id: 'prod-5',
    name: 'Cyber Sport Shield Sunglasses',
    description:
      'Aerodynamic single-lens sport shield with neon UV protection for high-speed cycling, running, and outdoor action.',
    price: 140.0,
    image_url:
      'https://images.unsplash.com/photo-1509695507497-903c140c43b0?w=800&auto=format&fit=crop&q=60',
    category: 'Sunglasses',
    slug: 'cyber-sport-visor-shield',
    tryon_type: 'face',
    try_on_type: 'sunglasses',
    try_on_overlay_url: SPORT_SHIELD_SVG,
  },
  {
    id: 'prod-6',
    name: 'Clear Crystal Transparent Glasses',
    description:
      'Ultra-lightweight clear crystal acetate frames featuring premium anti-reflective prescription-ready lenses.',
    price: 105.0,
    image_url:
      'https://images.unsplash.com/photo-1577803645773-f96470509666?w=800&auto=format&fit=crop&q=60',
    category: 'Eyeglasses',
    slug: 'clear-crystal-transparent-glasses',
    tryon_type: 'face',
    try_on_type: 'glasses',
    try_on_overlay_url: CLEAR_CRYSTAL_SVG,
  },

  // --- STANDARD E-COMMERCE PRODUCTS (NO AI TRY-ON) ---
  {
    id: 'prod-7',
    name: 'Minimalist Leather Watch',
    description:
      'A timeless analog timepiece featuring a genuine leather strap and scratch-resistant sapphire crystal glass.',
    price: 149.99,
    image_url:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    category: 'Accessories',
    slug: 'minimalist-leather-watch',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-8',
    name: 'Wireless Noise-Canceling Headphones',
    description:
      'Immersive audio experience with active noise cancellation, 30-hour battery life, and ultra-soft memory foam earcups.',
    price: 299.0,
    image_url:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'wireless-noise-canceling-headphones',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-9',
    name: 'Ergonomic Mechanical Keyboard',
    description:
      'Custom tactile switches, customizable RGB backlighting, and an anodized aluminum frame for high-performance typing.',
    price: 129.5,
    image_url:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'ergonomic-mechanical-keyboard',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-10',
    name: 'Premium Canvas Backpack',
    description:
      'Water-resistant heavy-duty canvas backpack with padded 15-inch laptop compartment and leather accents.',
    price: 110.0,
    image_url:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
    category: 'Bags',
    slug: 'premium-canvas-backpack',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-11',
    name: 'Portable Bluetooth Speaker',
    description:
      'Compact IPX7 waterproof wireless speaker delivering 360-degree sound with deep bass.',
    price: 79.95,
    image_url:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60',
    category: 'Electronics',
    slug: 'portable-bluetooth-speaker',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-12',
    name: 'Stainless Steel Water Bottle',
    description:
      'Double-wall vacuum insulated flask that keeps beverages cold for up to 24 hours or hot for 12 hours.',
    price: 34.99,
    image_url:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
    category: 'Home & Kitchen',
    slug: 'stainless-steel-water-bottle',
    tryon_type: 'none',
    try_on_type: 'none',
  },
  {
    id: 'prod-13',
    name: 'Premium Cotton Crewneck T-Shirt',
    description:
      'Ultra-soft 100% organic heavy-cotton crewneck t-shirt tailored for a modern relaxed fit.',
    price: 45.0,
    image_url:
      'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60',
    category: 'Apparel',
    slug: 'premium-cotton-tshirt',
    tryon_type: 'none',
    try_on_type: 'none',
  },
];

// In-memory store for newly added products by Admin
export const DYNAMIC_ADDED_PRODUCTS: Product[] = [];

/**
 * Data-fetching function querying Supabase products table with fallback.
 */
async function fetchProducts(
  search?: string | null,
  category?: string | null
): Promise<Product[]> {
  let allProducts: Product[] = [];

  try {
    let query = supabase.from('products').select('*');

    if (category && category.trim() !== '' && category !== 'All Categories') {
      query = query.ilike('category', category.trim());
    }

    if (search && search.trim() !== '') {
      const s = search.trim();
      query = query.or(`name.ilike.%${s}%,description.ilike.%${s}%`);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (!error && data && data.length > 0) {
      allProducts = data as Product[];
    }
  } catch (err) {
    console.error('Error fetching products from Supabase, using fallback:', err);
  }

  if (allProducts.length === 0) {
    allProducts = [...DYNAMIC_ADDED_PRODUCTS, ...FALLBACK_PRODUCTS];
  } else {
    allProducts = [...DYNAMIC_ADDED_PRODUCTS, ...allProducts];
  }

  // Fallback filtering if Supabase table is empty or unpopulated
  let result = [...allProducts];

  if (category && category.trim() !== '' && category !== 'All Categories') {
    result = result.filter(
      (p) => p.category.toLowerCase() === category.trim().toLowerCase()
    );
  }

  if (search && search.trim() !== '') {
    const term = search.trim().toLowerCase();
    result = result.filter(
      (p) =>
        p.name.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term)
    );
  }

  return result;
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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, price, image_url, category, stock, tryon_type } = body;

    if (!name || !price) {
      return NextResponse.json(
        { success: false, error: 'Product name and price are required' },
        { status: 400 }
      );
    }

    const defaultPlaceholder = `data:image/svg+xml;utf8,${encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="#f1f5f9"/><text x="200" y="210" text-anchor="middle" font-family="sans-serif" font-size="20" font-weight="600" fill="#64748b">No Image</text></svg>'
    )}`;

    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      name,
      description: description || '',
      price: Number(price),
      image_url: (image_url && String(image_url).trim()) || defaultPlaceholder,
      category: category || 'General',
      slug,
      stock: Number(stock || 10),
      tryon_type: tryon_type || 'none',
    };

    // Try inserting into Supabase
    try {
      const { data, error } = await supabase.from('products').insert([
        {
          name: newProduct.name,
          description: newProduct.description,
          price: newProduct.price,
          image_url: newProduct.image_url,
          category: newProduct.category,
          slug: newProduct.slug,
          stock: newProduct.stock,
          tryon_type: newProduct.tryon_type,
        }
      ]).select('*').single();

      if (!error && data) {
        DYNAMIC_ADDED_PRODUCTS.unshift(data as Product);
        return NextResponse.json({ success: true, product: data }, { status: 201 });
      }
    } catch (e) {
      console.warn('Supabase insert failed, storing fallback new product:', e);
    }

    DYNAMIC_ADDED_PRODUCTS.unshift(newProduct);
    return NextResponse.json({ success: true, product: newProduct }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: 'Failed to create product' },
      { status: 500 }
    );
  }
}

export async function PUT(request: Request) {
  try {
    const body = await request.json();
    const { id, stock, price, status } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Product ID is required' }, { status: 400 });
    }

    // Try updating Supabase
    try {
      const updateData: any = {};
      if (stock !== undefined) updateData.stock = stock;
      if (price !== undefined) updateData.price = price;

      const { data, error } = await supabase
        .from('products')
        .update(updateData)
        .eq('id', id)
        .select('*');

      if (!error && data) {
        return NextResponse.json({ success: true, data }, { status: 200 });
      }
    } catch (e) {
      console.warn('Supabase update failed:', e);
    }

    return NextResponse.json({ success: true, id, stock, price }, { status: 200 });
  } catch (error) {
    return NextResponse.json({ success: false, error: 'Failed to update product' }, { status: 500 });
  }
}
