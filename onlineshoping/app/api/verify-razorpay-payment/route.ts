import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { supabase } from '@/lib/supabase';
import { updateFallbackOrder } from '@/lib/orderStore';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, order_id } = body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return NextResponse.json(
        {
          success: false,
          error:
            'razorpay_order_id, razorpay_payment_id, and razorpay_signature are required',
        },
        { status: 400 }
      );
    }

    const secret = process.env.RAZORPAY_KEY_SECRET || '';

    if (!secret) {
      console.error('RAZORPAY_KEY_SECRET is not configured');
      return NextResponse.json(
        { success: false, error: 'Server configuration error' },
        { status: 500 }
      );
    }

    // 1. Recompute expected signature using HMAC SHA256 per Razorpay official spec
    const bodyToSign = `${razorpay_order_id}|${razorpay_payment_id}`;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(bodyToSign)
      .digest('hex');

    // 2. Compare signature
    const isSignatureValid = expectedSignature === razorpay_signature;

    if (!isSignatureValid) {
      console.warn(
        `Razorpay signature verification failed for order ${razorpay_order_id}`
      );
      return NextResponse.json(
        { success: false, error: 'Invalid payment signature' },
        { status: 400 }
      );
    }

    // 3. Update fallback store or Supabase order status to 'paid'
    const fallbackUpdated = updateFallbackOrder(order_id || razorpay_order_id, {
      status: 'paid',
      razorpay_payment_id,
      razorpay_order_id,
    });

    if (fallbackUpdated) {
      return NextResponse.json(
        {
          success: true,
          message: 'Payment verified successfully',
          order: {
            id: fallbackUpdated.id,
            status: fallbackUpdated.status,
            total_amount: fallbackUpdated.total_amount,
          },
        },
        { status: 200 }
      );
    }

    // Try updating by razorpay_order_id first
    let { data, error } = await supabase
      .from('orders')
      .update({
        status: 'paid',
        razorpay_payment_id: razorpay_payment_id,
        razorpay_order_id: razorpay_order_id,
      })
      .eq('razorpay_order_id', razorpay_order_id)
      .select('id, status, total_amount')
      .maybeSingle();

    // Fallback update by order_id (Supabase primary key) if search by razorpay_order_id did not return a row
    if (!data && order_id) {
      const { data: fallbackData, error: fallbackError } = await supabase
        .from('orders')
        .update({
          status: 'paid',
          razorpay_payment_id: razorpay_payment_id,
          razorpay_order_id: razorpay_order_id,
        })
        .eq('id', order_id)
        .select('id, status, total_amount')
        .maybeSingle();

      if (!fallbackError && fallbackData) {
        data = fallbackData;
        error = null;
      }
    }

    if (error) {
      console.error('Error updating order status to paid in Supabase:', error);
      return NextResponse.json(
        { success: false, error: error.message },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Payment verified successfully',
        order: data,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    const errObj = error as { message?: string };
    console.error('Error in verify-razorpay-payment API:', error);
    return NextResponse.json(
      { success: false, error: errObj?.message || 'Failed to verify payment' },
      { status: 500 }
    );
  }
}
