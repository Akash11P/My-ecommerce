import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { resolveProductId } from '@/lib/resolveProduct';

// GET: Fetch all cart_items rows for a given user_id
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
      .from('cart_items')
      .select('*, products (*)')
      .eq('user_id', userId)
      .order('created_at', { ascending: true });

    if (error) {
      if (
        error.code === '42P01' ||
        error.code === 'PGRST204' ||
        error.message?.includes('Could not find the table') ||
        error.message?.includes('fetch failed')
      ) {
        console.warn('Supabase cart_items table not found or network connection offline. Returning empty array.');
        return NextResponse.json({ success: true, data: [] }, { status: 200 });
      }
      console.error('Error fetching cart items:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json({ success: true, data: data || [] }, { status: 200 });
  } catch (error: any) {
    console.warn('Unhandled error in GET /api/cart:', error?.message || error);
    return NextResponse.json(
      { success: true, data: [] },
      { status: 200 }
    );
  }
}

// POST: Insert or update quantity of a cart_items row (user_id, product_id, quantity)
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { user_id, product_id, quantity = 1 } = body;

    if (!user_id || !product_id) {
      return NextResponse.json(
        { success: false, error: 'user_id and product_id are required' },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      return NextResponse.json(
        { success: false, error: 'quantity must be a positive number' },
        { status: 400 }
      );
    }

    const resolvedId = await resolveProductId(product_id);
    if (!resolvedId) {
      console.warn(`Product ID '${product_id}' could not be resolved to a DB UUID.`);
      return NextResponse.json(
        { success: false, error: 'Invalid product identifier' },
        { status: 400 }
      );
    }

    // Check if product already exists in user's cart
    const { data: existingItem, error: fetchError } = await supabase
      .from('cart_items')
      .select('*')
      .eq('user_id', user_id)
      .eq('product_id', resolvedId)
      .maybeSingle();

    if (fetchError) {
      console.error('Error checking existing cart item:', fetchError);
      return NextResponse.json(
        { success: false, error: fetchError.message },
        { status: 500 }
      );
    }

    if (existingItem) {
      // Update existing item quantity
      const newQuantity = existingItem.quantity + qty;
      const { data, error } = await supabase
        .from('cart_items')
        .update({ quantity: newQuantity })
        .eq('id', existingItem.id)
        .select('*, products (*)')
        .single();

      if (error) {
        console.error('Error updating cart item quantity:', error);
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, data }, { status: 200 });
    } else {
      // Insert new cart item
      const { data, error } = await supabase
        .from('cart_items')
        .insert({ user_id, product_id: resolvedId, quantity: qty })
        .select('*, products (*)')
        .single();

      if (error) {
        console.error('Error inserting cart item:', error);
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }

      return NextResponse.json({ success: true, data }, { status: 201 });
    }
  } catch (error) {
    console.error('Unhandled error in POST /api/cart:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to add item to cart' },
      { status: 500 }
    );
  }
}

// PATCH: Update the quantity of an existing cart_items row by id
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, quantity } = body;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id is required' },
        { status: 400 }
      );
    }

    const qty = Number(quantity);
    if (isNaN(qty) || qty <= 0) {
      return NextResponse.json(
        { success: false, error: 'quantity must be a positive number' },
        { status: 400 }
      );
    }

    const { data, error } = await supabase
      .from('cart_items')
      .update({ quantity: qty })
      .eq('id', id)
      .select('*, products (*)')
      .maybeSingle();

    if (error) {
      console.error('Error updating cart item:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    if (!data) {
      return NextResponse.json(
        { success: false, error: 'Cart item not found' },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, data }, { status: 200 });
  } catch (error) {
    console.error('Unhandled error in PATCH /api/cart:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to update cart item' },
      { status: 500 }
    );
  }
}

// DELETE: Remove a cart_items row by id
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    let id = searchParams.get('id');

    if (!id) {
      try {
        const body = await request.json();
        id = body?.id;
      } catch {
        // Body reading failed or empty
      }
    }

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'id parameter is required' },
        { status: 400 }
      );
    }

    const { error } = await supabase.from('cart_items').delete().eq('id', id);

    if (error) {
      console.error('Error deleting cart item:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { success: true, message: 'Cart item deleted successfully' },
      { status: 200 }
    );
  } catch (error) {
    console.error('Unhandled error in DELETE /api/cart:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to delete cart item' },
      { status: 500 }
    );
  }
}
