import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { resolveProductId } from '@/lib/resolveProduct';
import {
  saveFallbackOrder,
  getFallbackOrderById,
  getFallbackOrdersByUser,
  FallbackOrderItem,
} from '@/lib/orderStore';

interface RawCartItemInput {
  id?: string;
  product_id?: string;
  quantity?: number | string;
  price?: number | string;
  products?: {
    id?: string;
    name?: string;
    price?: number | string;
    image_url?: string;
    category?: string;
    slug?: string;
  };
}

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

    // 1. Calculate total amount if not explicitly provided and resolve product UUIDs
    let computedTotal = 0;
    const orderItemsData = await Promise.all(
      (cart_items as RawCartItemInput[]).map(async (item, index) => {
        const rawId = item.product_id || item.products?.id || item.products?.slug || '';
        const resolvedId = await resolveProductId(rawId);
        const price = Number(item.price ?? item.products?.price ?? 0);
        const quantity = Number(item.quantity || 1);
        computedTotal += price * quantity;

        return {
          product_id: resolvedId,
          raw_product_id: rawId || `item-${index}`,
          quantity,
          price,
          products: item.products,
        };
      })
    );

    const validOrderItems = orderItemsData.filter((item) => Boolean(item.product_id));

    const finalTotal =
      total_amount !== undefined && total_amount !== null
        ? Number(total_amount)
        : computedTotal;

    // 2. Try inserting into Supabase public.orders table
    let orderId: string | null = null;
    try {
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

      if (!orderError && newOrder) {
        orderId = newOrder.id;

        if (validOrderItems.length > 0) {
          const orderItemsToInsert = validOrderItems.map((item) => ({
            order_id: orderId!,
            product_id: item.product_id!,
            quantity: item.quantity,
            price: item.price,
          }));

          const { error: itemsError } = await supabase
            .from('order_items')
            .insert(orderItemsToInsert);

          if (itemsError) {
            console.warn('Error creating order_items in Supabase:', itemsError);
          }
        }

        const { error: clearCartError } = await supabase
          .from('cart_items')
          .delete()
          .eq('user_id', user_id);

        if (clearCartError) {
          console.warn('Error clearing cart_items in Supabase:', clearCartError);
        }
      } else if (orderError) {
        console.warn('Supabase order insert failed, using fallback store:', orderError.message);
      }
    } catch (supaErr) {
      console.warn('Supabase unreachable during order creation, using fallback store:', supaErr);
    }

    // 3. Fallback store when Supabase is unreachable or table unavailable
    if (!orderId) {
      orderId = `ord-${Date.now()}`;
      const fallbackItems: FallbackOrderItem[] = orderItemsData.map((item, idx) => ({
        id: `oi-${Date.now()}-${idx}`,
        order_id: orderId!,
        product_id: item.product_id || item.raw_product_id,
        quantity: item.quantity,
        price: item.price,
        products: item.products
          ? {
              id: item.products.id || item.raw_product_id,
              name: item.products.name || 'Product',
              image_url: item.products.image_url || '',
              category: item.products.category || 'General',
              slug: item.products.slug,
            }
          : undefined,
      }));

      saveFallbackOrder({
        id: orderId,
        user_id,
        status: 'pending',
        total_amount: finalTotal,
        shipping_name: shipping_name || null,
        shipping_address: shipping_address || null,
        shipping_city: shipping_city || null,
        shipping_postal_code: shipping_postal_code || null,
        shipping_phone: shipping_phone || null,
        created_at: new Date().toISOString(),
        order_items: fallbackItems,
      });
    }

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

    if (orderId) {
      const localOrder = getFallbackOrderById(orderId);
      if (localOrder) {
        return NextResponse.json({ success: true, data: localOrder }, { status: 200 });
      }

      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items (*, products (*))')
          .eq('id', orderId)
          .maybeSingle();

        if (!error && data) {
          return NextResponse.json({ success: true, data }, { status: 200 });
        }
      } catch (err) {
        console.warn('Supabase GET order failed:', err);
      }

      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    if (userId) {
      const fallbackUserOrders = getFallbackOrdersByUser(userId);
      try {
        const { data, error } = await supabase
          .from('orders')
          .select('*, order_items (*, products (*))')
          .eq('user_id', userId)
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(data)) {
          return NextResponse.json(
            { success: true, data: [...fallbackUserOrders, ...data] },
            { status: 200 }
          );
        }
      } catch (err) {
        console.warn('Supabase GET user orders failed:', err);
      }

      return NextResponse.json(
        { success: true, data: fallbackUserOrders },
        { status: 200 }
      );
    }
  } catch (error) {
    console.error('Unhandled error in GET /api/orders:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch orders' },
      { status: 500 }
    );
  }
}
