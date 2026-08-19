import { NextResponse } from 'next/server';
import { supabase } from '@/lib/supabase';
import { razorpay } from '@/lib/razorpay';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { order_id } = body;

    if (!order_id) {
      return NextResponse.json(
        { success: false, error: 'order_id is required' },
        { status: 400 }
      );
    }

    // 1. Fetch order's total_amount from Supabase
    const { data: order, error: fetchError } = await supabase
      .from('orders')
      .select('id, total_amount, status')
      .eq('id', order_id)
      .maybeSingle();

    if (fetchError || !order) {
      console.error('Error fetching Supabase order:', fetchError);
      return NextResponse.json(
        { success: false, error: 'Order not found' },
        { status: 404 }
      );
    }

    // 2. Amount in paise (total_amount * 100)
    const amountInPaise = Math.round(Number(order.total_amount) * 100);

    // 3. Create a Razorpay Order
    const razorpayOrderOptions = {
      amount: amountInPaise,
      currency: 'INR',
      receipt: `receipt_${order.id.slice(0, 8)}`,
      notes: {
        supabase_order_id: order.id,
      },
    };

    const razorpayOrder = await razorpay.orders.create(razorpayOrderOptions);

    if (!razorpayOrder || !razorpayOrder.id) {
      return NextResponse.json(
        { success: false, error: 'Failed to create Razorpay order' },
        { status: 500 }
      );
    }

    // 4. Save the Razorpay order id into razorpay_order_id on our Supabase order
    const { error: updateError } = await supabase
      .from('orders')
      .update({ razorpay_order_id: razorpayOrder.id })
      .eq('id', order.id);

    if (updateError) {
      console.error('Error saving razorpay_order_id to Supabase:', updateError);
      return NextResponse.json(
        { success: false, error: updateError.message },
        { status: 500 }
      );
    }

    // 5. Return the Razorpay order id and amount to the frontend
    return NextResponse.json(
      {
        success: true,
        razorpay_order_id: razorpayOrder.id,
        amount: amountInPaise,
        currency: 'INR',
        key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || process.env.RAZORPAY_KEY_ID,
      },
      { status: 200 }
    );
  } catch (error: any) {
    console.error('Error in create-razorpay-order API:', error);
    return NextResponse.json(
      { success: false, error: error?.message || 'Failed to create Razorpay order' },
      { status: 500 }
    );
  }
}
