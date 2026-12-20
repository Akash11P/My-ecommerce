'use client';

import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  CheckCircle2,
  Package,
  MapPin,
  Phone,
  User,
  ShoppingBag,
  ArrowRight,
  Loader2,
} from 'lucide-react';

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  products?: {
    name: string;
    image_url: string;
    category: string;
  };
}

interface OrderDetails {
  id: string;
  user_id: string;
  status: string;
  total_amount: number;
  shipping_name?: string;
  shipping_address?: string;
  shipping_city?: string;
  shipping_postal_code?: string;
  shipping_phone?: string;
  created_at: string;
  order_items: OrderItem[];
}

export default function OrderConfirmationPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const orderId = resolvedParams.id;

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchOrder() {
      try {
        setIsLoading(true);
        const res = await fetch(`/api/orders?order_id=${encodeURIComponent(orderId)}`);
        const json = await res.json();

        if (res.ok && json.success && json.data) {
          setOrder(json.data);
        } else {
          setError(json.error || 'Failed to load order details');
        }
      } catch (err) {
        console.error('Error fetching order details:', err);
        setError('An error occurred while loading order details');
      } finally {
        setIsLoading(false);
      }
    }

    if (orderId) {
      fetchOrder();
    }
  }, [orderId]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm">Loading order details...</p>
          </div>
        ) : error || !order ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-semibold text-foreground">Order Not Found</h2>
            <p className="text-sm text-muted-foreground max-w-sm">
              We couldn't locate details for Order ID: <span className="font-mono text-xs">{orderId}</span>
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header Success Banner */}
            <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 dark:border-emerald-950/60 dark:bg-emerald-950/20">
              <CheckCircle2 className="h-16 w-16 text-emerald-600 dark:text-emerald-400 mb-4" />
              <h1 className="text-3xl font-extrabold text-foreground">
                Order Confirmed!
              </h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-md">
                Thank you for your purchase. Your order has been placed successfully and is being processed.
              </p>
              <div className="mt-4 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card px-4 py-1.5 text-xs font-mono font-medium text-foreground shadow-sm truncate">
                <span className="truncate break-all">Order ID: {order.id}</span>
              </div>
            </div>

            {/* Flipkart-Style Visual Tracking Timeline */}
            <div className="rounded-2xl border border-border bg-card p-6 shadow-sm space-y-6">
              <div className="flex items-center justify-between border-b border-border pb-4">
                <div className="flex items-center gap-2">
                  <Package className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground">Delivery Status</h3>
                </div>
                <span className="text-xs font-semibold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-3 py-1 rounded-full">
                  Expected Delivery in 3-5 Business Days
                </span>
              </div>

              {/* Progress Steps */}
              <div className="relative pt-2">
                <div className="grid grid-cols-4 gap-2 text-center text-xs">
                  {/* Step 1: Placed */}
                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className="h-9 w-9 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shadow-md z-10">
                      ✓
                    </div>
                    <span className="font-bold text-foreground">Order Placed</span>
                    <span className="text-[11px] text-muted-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Step 2: Processing */}
                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold shadow-md z-10 ${
                      ['pending', 'processing', 'shipped', 'out_for_delivery', 'delivered'].includes(order.status?.toLowerCase())
                        ? 'bg-emerald-600 text-white'
                        : 'bg-muted text-muted-foreground border border-border'
                    }`}>
                      ✓
                    </div>
                    <span className="font-bold text-foreground">Packed</span>
                    <span className="text-[11px] text-muted-foreground">Processed</span>
                  </div>

                  {/* Step 3: Shipped */}
                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold shadow-md z-10 ${
                      ['shipped', 'out_for_delivery', 'delivered'].includes(order.status?.toLowerCase())
                        ? 'bg-emerald-600 text-white'
                        : 'bg-muted text-muted-foreground border border-border'
                    }`}>
                      {['shipped', 'out_for_delivery', 'delivered'].includes(order.status?.toLowerCase()) ? '✓' : '3'}
                    </div>
                    <span className="font-bold text-foreground">Shipped</span>
                    <span className="text-[11px] text-muted-foreground">In Transit</span>
                  </div>

                  {/* Step 4: Delivered */}
                  <div className="flex flex-col items-center space-y-2 relative">
                    <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold shadow-md z-10 ${
                      order.status?.toLowerCase() === 'delivered'
                        ? 'bg-emerald-600 text-white'
                        : 'bg-muted text-muted-foreground border border-border'
                    }`}>
                      {order.status?.toLowerCase() === 'delivered' ? '✓' : '4'}
                    </div>
                    <span className="font-bold text-foreground">Delivered</span>
                    <span className="text-[11px] text-muted-foreground">Estimate: 3-5 days</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Order Information & Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Shipping Details */}
              <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <MapPin className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground">Shipping Address</h3>
                </div>
                <div className="space-y-2 text-sm text-foreground/80">
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <User className="h-4 w-4 text-muted-foreground" />
                    {order.shipping_name || 'Customer'}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-muted-foreground" />
                    {order.shipping_address}, {order.shipping_city} {order.shipping_postal_code}
                  </p>
                  {order.shipping_phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-muted-foreground" />
                      {order.shipping_phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Order Status & Total */}
              <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-border pb-3">
                  <Package className="h-5 w-5 text-primary" />
                  <h3 className="text-base font-bold text-foreground">Order Overview</h3>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Status</span>
                    <span className="inline-flex items-center rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary capitalize">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-muted-foreground">Date</span>
                    <span className="font-medium text-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-border pt-2 font-extrabold text-base">
                    <span>Total Paid</span>
                    <span className="text-lg text-primary">
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(order.total_amount)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Purchased Items List */}
            <div className="rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-foreground border-b border-border pb-3">
                Items Ordered
              </h3>
              <div className="divide-y divide-border">
                {order.order_items?.map((item) => {
                  const product = item.products;
                  return (
                    <div key={item.id} className="flex gap-4 py-3 items-center">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                        {product?.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product?.name ? `${product.name} item image` : 'Ordered product image'}
                            fill
                            unoptimized
                            className="object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground truncate">
                          {product?.name || 'Product'}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Qty: {item.quantity} ×{' '}
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                          }).format(item.price)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-foreground">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                          }).format(item.price * item.quantity)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Back to Products & View All Orders CTA */}
            <div className="flex flex-wrap justify-center gap-4 pt-4">
              <Link
                href="/orders"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-6 py-3.5 min-h-[48px] text-base font-bold text-foreground shadow-sm hover:bg-muted transition-colors"
              >
                <Package className="h-5 w-5 text-primary" />
                <span>View All Orders</span>
              </Link>

              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 min-h-[48px] text-base font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors"
              >
                <span>Continue Shopping</span>
                <ArrowRight className="h-5 w-5" />
              </Link>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
