import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { getFallbackOrderById } from '@/lib/orderStore';

const UUID_REGEX = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> | { id: string } }
) {
  try {
    const resolvedParams = await params;
    const { id } = resolvedParams;

    if (!id) {
      return NextResponse.json(
        { success: false, error: 'Order ID parameter is required' },
        { status: 400 }
      );
    }

    const fallbackOrder = getFallbackOrderById(id);
    if (fallbackOrder) {
      return NextResponse.json(
        {
          success: true,
          id: fallbackOrder.id,
          status: fallbackOrder.status,
          order: fallbackOrder,
        },
        { status: 200 }
      );
    }

    let orderData = null;
    let fetchError = null;

    // Check if ID is a valid UUID or Razorpay Order ID format
    if (UUID_REGEX.test(id)) {
      const { data, error } = await supabase
        .from('orders')
        .select('id, user_id, status, total_amount, razorpay_order_id, razorpay_payment_id, created_at')
        .eq('id', id)
        .maybeSingle();

      orderData = data;
      fetchError = error;
    } else {
      const { data, error } = await supabase
        .from('orders')
        .select('id, user_id, status, total_amount, razorpay_order_id, razorpay_payment_id, created_at')
        .eq('razorpay_order_id', id)
        .maybeSingle();

      orderData = data;
      fetchError = error;
    }

    // If initial query didn't find the order, fallback to querying by razorpay_order_id
    if (!orderData && UUID_REGEX.test(id)) {
      const { data } = await supabase
        .from('orders')
        .select('id, user_id, status, total_amount, razorpay_order_id, razorpay_payment_id, created_at')
        .eq('razorpay_order_id', id)
        .maybeSingle();

      if (data) {
        orderData = data;
        fetchError = null;
      }
    }

    if (fetchError) {
      if (
        fetchError.code === '42P01' ||
        fetchError.code === 'PGRST204' ||
        fetchError.message?.includes('Could not find the table')
      ) {
        console.warn('Supabase public.orders table not found.');
        return NextResponse.json(
          { success: false, error: 'Orders database table not available' },
          { status: 404 }
        );
      }
      console.error('Error fetching order status from Supabase:', fetchError);
      return NextResponse.json(
        { success: false, error: fetchError.message },
        { status: 500 }
      );
    }

    if (!orderData) {
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        id: orderData.id,
        status: orderData.status,
        order: orderData,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error('Unhandled error in GET /api/order-status/[id]:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to fetch order status' },
      { status: 500 }
    );
  }
}
