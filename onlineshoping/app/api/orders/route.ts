import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';

// POST: Create a new order with order_items and clear cart_items
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      user_id,
      cart_items,
      shipping_name,
      shipping_address,
      shipping_city,
      shipping_postal_code,
      shipping_phone,
      total_amount,
    } = body;

    if (!user_id) {
      return NextResponse.json(
        { success: false, error: 'user_id is required' },
        { status: 400 }
      );
    }

    if (!cart_items || !Array.isArray(cart_items) || cart_items.length === 0) {
      return NextResponse.json(
        { success: false, error: 'cart_items must be a non-empty array' },
        { status: 400 }
      );
    }

    // 1. Calculate total amount if not explicitly provided
    let computedTotal = 0;
    const orderItemsData = cart_items.map((item: any) => {
      const productId = item.product_id || item.products?.id;
      const price = Number(item.price ?? item.products?.price ?? 0);
      const quantity = Number(item.quantity || 1);
      computedTotal += price * quantity;

      return {
        product_id: productId,
        quantity,
        price,
      };
    });

    const finalTotal =
      total_amount !== undefined && total_amount !== null
        ? Number(total_amount)
        : computedTotal;

    // 2. Insert new row into public.orders table with status "pending"
    const { data: newOrder, error: orderError } = await supabase
      .from('orders')
      .insert({
        user_id,
        status: 'pending',
        total_amount: finalTotal,
        shipping_name: shipping_name || null,
        shipping_address: shipping_address || null,
        shipping_city: shipping_city || null,
        shipping_postal_code: shipping_postal_code || null,
        shipping_phone: shipping_phone || null,
      })
      .select('id')
      .single();

    if (orderError || !newOrder) {
      console.error('Error creating order row in Supabase:', orderError);
      return NextResponse.json(
        { success: false, error: orderError?.message || 'Failed to create order' },
        { status: 500 }
      );
    }

    const orderId = newOrder.id;

    // 3. Insert matching rows into public.order_items table
    const orderItemsToInsert = orderItemsData.map((item) => ({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price,
    }));

    const { error: itemsError } = await supabase
      .from('order_items')
      .insert(orderItemsToInsert);

    if (itemsError) {
      console.error('Error creating order_items in Supabase:', itemsError);
      return NextResponse.json(
        { success: false, error: itemsError.message },
        { status: 500 }
      );
    }

    // 4. Clear the user's cart_items rows
    const { error: clearCartError } = await supabase
      .from('cart_items')
      .delete()
      .eq('user_id', user_id);

    if (clearCartError) {
      console.error('Error clearing cart_items in Supabase:', clearCartError);
    }

    // 5. Return the new order's ID
    return NextResponse.json(
      {
        success: true,
        orderId,
        order_id: orderId,
        id: orderId,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('Unhandled error in POST /api/orders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to process order' },
      { status: 500 }
    );
  }
}

// GET: Fetch orders for a user or fetch a specific order by id
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get('user_id');
    const orderId = searchParams.get('order_id') || searchParams.get('id');

    if (!userId && !orderId) {
      return NextResponse.json(
        { success: false, error: 'user_id or order_id query parameter is required' },
        { status: 400 }
      );
    }

    let query = supabase.from('orders').select('*, order_items (*, products (*))');

    if (orderId) {
      query = query.eq('id', orderId);
      const { data, error } = await query.maybeSingle();
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
      return NextResponse.json({ success: true, data }, { status: 200 });
    }

    if (userId) {
      query = query.eq('user_id', userId).order('created_at', { ascending: false });
      const { data, error } = await query;
      if (error) {
        return NextResponse.json(
          { success: false, error: error.message },
          { status: 500 }
        );
      }
      return NextResponse.json({ success: true, data: data || [] }, { status: 200 });
    }
  } catch (error) {
    console.error('Unhandled error in GET /api/orders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
