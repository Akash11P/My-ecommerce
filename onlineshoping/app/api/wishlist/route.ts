import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { resolveProductId } from '@/lib/resolveProduct';

// GET: Fetch all wishlist_items rows for a given user_id
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');

    if (!userId) {
      return NextResponse.json(
        { success: false, error: 'user_id query parameter is required' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('wishlist_items')
      .select('*, products (*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      if (
        error.code === '42P01' ||
        error.code === 'PGRST204' ||
        error.code === '22P02' ||
        error.message?.includes('Could not find the table')
      ) {
        console.warn('Supabase public.wishlist_items table not found or unavailable. Returning empty array.');
        return NextResponse.json({ success: true, data: [] }, { status: 200 });
      }
      console.error('Error fetching wishlist items:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: data || [] }, { status: 200 });
  } catch (error) {
    console.error('Unhandled error in GET /api/wishlist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch wishlist items' },
      { status: 500 }
    );
  }
}

// POST: Toggle (insert or remove) a wishlist item for (user_id, product_id)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user_id, product_id } = body;

    if (!user_id || !product_id) {
      return NextResponse.json(
        { success: false, error: 'user_id and product_id are required' },
        { status: 400 }
      );
    }

    const resolvedId = await resolveProductId(product_id);

    if (!resolvedId) {
      // If product_id cannot be mapped to a DB UUID (e.g. local fallback data), acknowledge gracefully
      return NextResponse.json(
        { success: true, action: 'added', fallback: true },
        { status: 200 }
      );
    }

    // Check if product already exists in user's wishlist
    const { data: existingItem, error: fetchError } = await supabase
      .from('wishlist_items')
      .select('*')
      .eq('user_id', user_id)
      .eq('product_id', resolvedId)
      .maybeSingle();

    if (fetchError && !fetchError.message?.includes('Could not find the table')) {
      console.error('Error checking existing wishlist item:', fetchError);
      return NextResponse.json(
        { success: false, error: fetchError.message },
        { status: 500 }
      );
    }

    if (existingItem) {
      // Toggle off: Delete existing wishlist item
      const { error: deleteError } = await supabase
        .from('wishlist_items')
        .delete()
        .eq('id', existingItem.id);

      if (deleteError) {
        console.error('Error removing from wishlist:', deleteError);
        return NextResponse.json(
          { success: false, error: deleteError.message },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { success: true, action: 'removed', product_id: resolvedId },
        { status: 200 }
      );
    } else {
      // Toggle on: Insert new wishlist item
      const { data, error: insertError } = await supabase
        .from('wishlist_items')
        .insert({ user_id, product_id: resolvedId })
        .select('*, products (*)')
        .single();

      if (insertError) {
        console.error('Error adding to wishlist:', insertError);
        return NextResponse.json(
          { success: false, error: insertError.message },
          { status: 500 }
        );
      }

      return NextResponse.json(
        { success: true, action: 'added', data },
        { status: 201 }
      );
    }
  } catch (error) {
    console.error('Unhandled error in POST /api/wishlist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update wishlist' },
      { status: 500 }
    );
  }
}

// DELETE: Remove a wishlist item by user_id & product_id or by id
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');
    let userId = searchParams.get('user_id');
    let productId = searchParams.get('product_id');

    if (!id && (!userId || !productId)) {
      try {
        const body = await request.json();
        id = body?.id;
        userId = body?.user_id;
        productId = body?.product_id;
      } catch {
        // Body optional
      }
    }

    if (!id && (!userId || !productId)) {
      return NextResponse.json(
        { success: false, error: 'id or (user_id and product_id) parameters are required' },
        { status: 400 }
      );
    }

    let query = supabase.from('wishlist_items').delete();
    if (id) {
      query = query.eq('id', id);
    } else if (userId && productId) {
      const resolvedId = (await resolveProductId(productId)) || productId;
      query = query.eq('user_id', userId).eq('product_id', resolvedId);
    }

    const { error } = await query;

    if (error) {
      console.error('Error deleting wishlist item:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Wishlist item deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Unhandled error in DELETE /api/wishlist:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete wishlist item' },
      { status: 500 }
    );
  }
}
