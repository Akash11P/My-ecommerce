'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, ArrowLeft } from 'lucide-react';

export default function CartPage() {
  const { cartItems, isLoading, updateQuantity, removeFromCart, subtotal, user } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Shopping Cart
          </h1>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-blue-600 hover:text-blue-700 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {!user ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800 my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-slate-400" />
            <h2 className="text-xl font-semibold">Please sign in to view your cart</h2>
            <p className="text-sm text-foreground/60 max-w-md">
              Sign in with Google to view saved items and proceed to checkout.
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-20">
            <p className="text-foreground/60 text-sm">Loading your cart items...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800 my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-slate-400" />
            <h2 className="text-xl font-semibold">Your cart is empty</h2>
            <p className="text-sm text-foreground/60 max-w-md">
              Looks like you haven't added any items to your shopping cart yet.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 rounded-2xl border border-slate-200 bg-background p-6 dark:border-slate-800 shadow-sm divide-y divide-slate-100 dark:divide-slate-800">
              {cartItems.map((item) => {
                const product = item.products;
                const price = product?.price || 0;
                const totalItemPrice = price * item.quantity;

                return (
                  <div key={item.id} className="flex flex-col sm:flex-row gap-4 py-4 sm:items-center">
                    <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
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
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-base font-bold text-foreground">{product?.name}</h3>
                          <p className="text-xs text-foreground/60">{product?.category}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between">
                        <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-1.5 text-slate-600 hover:text-foreground dark:text-slate-300 transition-colors"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-10 text-center text-sm font-semibold text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-1.5 text-slate-600 hover:text-foreground dark:text-slate-300 transition-colors"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-base font-extrabold text-foreground">
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: 'USD',
                            }).format(totalItemPrice)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary Sidebar */}
            <div className="lg:col-span-4 rounded-2xl border border-slate-200 bg-background p-6 dark:border-slate-800 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-foreground">Order Summary</h2>

              <div className="space-y-3 text-sm border-b border-slate-100 dark:border-slate-800 pb-4">
                <div className="flex justify-between text-foreground/75">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-foreground/75">
                  <span>Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Free</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-extrabold text-foreground">
                <span>Total</span>
                <span className="text-xl text-blue-600 dark:text-blue-400">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  }).format(subtotal)}
                </span>
              </div>

              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-base font-bold text-white shadow-md hover:bg-blue-700 active:scale-[0.99] transition-all"
              >
                <span>Proceed to Checkout</span>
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
