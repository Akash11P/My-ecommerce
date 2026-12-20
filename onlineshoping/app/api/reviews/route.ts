import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

export interface Review {
  id: string;
  product_id: string;
  user_name: string;
  user_avatar?: string;
  rating: number; // 1 to 5
  title: string;
  comment: string;
  created_at: string;
  verified_purchase?: boolean;
}

// Initial mock review dataset to populate Flipkart ratings for all products
const INITIAL_REVIEWS: Record<string, Review[]> = {
  'prod-1': [
    {
      id: 'rev-101',
      product_id: 'prod-1',
      user_name: 'Rahul Sharma',
      rating: 5,
      title: 'Superb quality and fit!',
      comment: 'The UV protection and polarized lenses are genuine. Looks super stylish and fits comfortably on my face.',
      created_at: '2026-09-15T10:30:00Z',
      verified_purchase: true,
    },
    {
      id: 'rev-102',
      product_id: 'prod-1',
      user_name: 'Ananya Verma',
      rating: 4,
      title: 'Value for money',
      comment: 'Sturdy frame construction and sleek dark lenses. The virtual try-on feature helped me pick the right shape.',
      created_at: '2026-09-18T14:15:00Z',
      verified_purchase: true,
    },
  ],
  'prod-2': [
    {
      id: 'rev-201',
      product_id: 'prod-2',
      user_name: 'Vikram Patel',
      rating: 5,
      title: 'Premium gold finish!',
      comment: 'Looks and feels extremely luxurious. The 18K gold rim reflection is stunning in sunlight.',
      created_at: '2026-09-20T09:00:00Z',
      verified_purchase: true,
    },
  ],
  'prod-3': [
    {
      id: 'rev-301',
      product_id: 'prod-3',
      user_name: 'Priya Sundaram',
      rating: 5,
      title: 'Classic Aviators, flawless!',
      comment: 'Lightweight double bridge frames with crystal clear glare reduction. Highly recommended!',
      created_at: '2026-09-22T11:45:00Z',
      verified_purchase: true,
    },
  ],
  'prod-7': [
    {
      id: 'rev-701',
      product_id: 'prod-7',
      user_name: 'Arjun Das',
      rating: 5,
      title: 'Minimalist perfection',
      comment: 'The genuine leather strap feels rich. Sapphire glass gives zero scratches after weeks of use.',
      created_at: '2026-09-24T16:20:00Z',
      verified_purchase: true,
    },
  ],
  'prod-8': [
    {
      id: 'rev-801',
      product_id: 'prod-8',
      user_name: 'Siddharth M.',
      rating: 5,
      title: 'Mind-blowing Noise Cancellation',
      comment: 'Cancels out background noise completely. Bass is punchy and 30hr battery life is real.',
      created_at: '2026-09-25T18:00:00Z',
      verified_purchase: true,
    },
  ],
};

// GET: Fetch reviews for a specific product or calculate overall rating stats
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const productId = searchParams.get('product_id');

    if (!productId) {
      return NextResponse.json(
        { success: false, error: 'product_id parameter is required' },
        { status: 400 }
      );
    }

    // Attempt to query Supabase first if reviews table exists
    try {
      const { data: dbReviews, error: dbError } = await supabase
        .from('product_reviews')
        .select('*')
        .eq('product_id', productId)
        .order('created_at', { ascending: false });

      if (!dbError && dbReviews && dbReviews.length > 0) {
        const total = dbReviews.length;
        const avg = (
          dbReviews.reduce((sum, r) => sum + r.rating, 0) / total
        ).toFixed(1);

        return NextResponse.json({
          success: true,
          reviews: dbReviews,
          averageRating: parseFloat(avg),
          totalReviews: total,
        });
      }
    } catch {
      // Fallback to local memory reviews dataset
    }

    // Fallback data response
    const productReviews = INITIAL_REVIEWS[productId] || [
      {
        id: `rev-default-1-${productId}`,
        product_id: productId,
        user_name: 'Verified Customer',
        rating: 5,
        title: 'Great product, matches description!',
        comment: 'Fast delivery, excellent packaging, and top tier build quality.',
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        verified_purchase: true,
      },
      {
        id: `rev-default-2-${productId}`,
        product_id: productId,
        user_name: 'Karan Nair',
        rating: 4,
        title: 'Satisfied with purchase',
        comment: 'Good overall value. Packaging was neat and delivered on schedule.',
        created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
        verified_purchase: true,
      },
    ];

    const total = productReviews.length;
    const avg = (
      productReviews.reduce((sum, r) => sum + r.rating, 0) / total
    ).toFixed(1);

    return NextResponse.json({
      success: true,
      reviews: productReviews,
      averageRating: parseFloat(avg),
      totalReviews: total,
    });
  } catch (error) {
    console.error('Error fetching reviews:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch reviews' },
      { status: 500 }
    );
  }
}

// POST: Add a new review
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { product_id, user_name, rating, title, comment } = body;

    if (!product_id || !rating || !comment) {
      return NextResponse.json(
        { success: false, error: 'product_id, rating, and comment are required' },
        { status: 400 }
      );
    }

    const newReview: Review = {
      id: `rev-${Date.now()}`,
      product_id,
      user_name: user_name || 'Anonymous Buyer',
      rating: Math.min(5, Math.max(1, Number(rating))),
      title: title || 'Customer Review',
      comment,
      created_at: new Date().toISOString(),
      verified_purchase: true,
    };

    // Store in INITIAL_REVIEWS memory cache
    if (!INITIAL_REVIEWS[product_id]) {
      INITIAL_REVIEWS[product_id] = [];
    }
    INITIAL_REVIEWS[product_id].unshift(newReview);

    // Try storing in Supabase if table exists
    try {
      await supabase.from('product_reviews').insert({
        product_id,
        user_name: newReview.user_name,
        rating: newReview.rating,
        title: newReview.title,
        comment: newReview.comment,
      });
    } catch (err) {
      console.warn('Supabase product_reviews table write skipped:', err);
    }

    return NextResponse.json(
      { success: true, review: newReview },
      { status: 201 }
    );
  } catch (error) {
    console.error('Error posting review:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to post review' },
      { status: 500 }
    );
  }
}
