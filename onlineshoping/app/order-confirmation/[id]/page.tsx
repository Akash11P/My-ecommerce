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
          <div className="flex flex-col items-center justify-center py-24 text-foreground/60">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
            <p className="text-sm">Loading order details...</p>
          </div>
        ) : error || !order ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800 my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-slate-400" />
            <h2 className="text-xl font-semibold text-foreground">Order Not Found</h2>
            <p className="text-sm text-foreground/60 max-w-sm">
              We couldn't locate details for Order ID: <span className="font-mono text-xs">{orderId}</span>
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Back to Shop
            </Link>
          </div>
        ) : (
          <div className="space-y-8">
            {/* Header Success Banner */}
            <div className="flex flex-col items-center justify-center text-center rounded-2xl border border-emerald-200 bg-emerald-50/60 p-8 dark:border-emerald-950/60 dark:bg-emerald-950/20">
              <CheckCircle2 className="h-16 w-16 text-emerald-600 dark:text-emerald-400 mb-4" />
              <h1 className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
                Order Confirmed!
              </h1>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 max-w-md">
                Thank you for your purchase. Your order has been placed successfully and is being processed.
              </p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-mono font-medium text-slate-700 shadow-sm dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300">
                <span>Order ID: {order.id}</span>
              </div>
            </div>

            {/* Order Information & Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Shipping Details */}
              <div className="rounded-2xl border border-slate-200 bg-background p-6 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <MapPin className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-bold text-foreground">Shipping Address</h3>
                </div>
                <div className="space-y-2 text-sm text-foreground/80">
                  <p className="font-semibold text-foreground flex items-center gap-2">
                    <User className="h-4 w-4 text-slate-400" />
                    {order.shipping_name || 'Customer'}
                  </p>
                  <p className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {order.shipping_address}, {order.shipping_city} {order.shipping_postal_code}
                  </p>
                  {order.shipping_phone && (
                    <p className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-slate-400" />
                      {order.shipping_phone}
                    </p>
                  )}
                </div>
              </div>

              {/* Order Status & Total */}
              <div className="rounded-2xl border border-slate-200 bg-background p-6 dark:border-slate-800 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                  <Package className="h-5 w-5 text-blue-600" />
                  <h3 className="text-base font-bold text-foreground">Order Overview</h3>
                </div>
                <div className="space-y-3 text-sm">
                  <div className="flex justify-between items-center">
                    <span className="text-foreground/75">Status</span>
                    <span className="inline-flex items-center rounded-full bg-blue-100 px-3 py-0.5 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300 capitalize">
                      {order.status}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-foreground/75">Date</span>
                    <span className="font-medium text-foreground">
                      {new Date(order.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex justify-between items-center border-t border-slate-100 dark:border-slate-800 pt-2 font-extrabold text-base">
                    <span>Total Paid</span>
                    <span className="text-lg text-blue-600 dark:text-blue-400">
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
            <div className="rounded-2xl border border-slate-200 bg-background p-6 dark:border-slate-800 shadow-sm space-y-4">
              <h3 className="text-base font-bold text-foreground border-b border-slate-100 dark:border-slate-800 pb-3">
                Items Ordered
              </h3>
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {order.order_items?.map((item) => {
                  const product = item.products;
                  return (
                    <div key={item.id} className="flex gap-4 py-3 items-center">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                        {product?.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product.name || 'Product'}
                            fill
                            unoptimized
                            className="object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-xs text-slate-400">
                            No image
                          </div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-semibold text-foreground truncate">
                          {product?.name || 'Product'}
                        </h4>
                        <p className="text-xs text-foreground/60 mt-0.5">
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

            {/* Back to Products CTA */}
            <div className="flex justify-center pt-4">
              <Link
                href="/products"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-blue-700 transition-colors"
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
