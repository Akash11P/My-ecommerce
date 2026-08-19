'use client';

import React from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

export default function CartDrawer() {
  const {
    isCartOpen,
    setIsCartOpen,
    cartItems,
    isLoading,
    updateQuantity,
    removeFromCart,
    subtotal,
    user,
  } = useCart();

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm transition-opacity duration-200"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-4 sm:pl-10">
        <div className="w-screen max-w-md border-l border-slate-200 bg-background shadow-2xl dark:border-slate-800 flex flex-col transition-all duration-300">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-blue-600" />
              <h2 className="text-lg font-bold text-foreground">Your Shopping Cart</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="rounded-lg p-1.5 text-foreground/60 hover:bg-slate-100 hover:text-foreground dark:hover:bg-slate-800 transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!user ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-3">
                <ShoppingBag className="h-12 w-12 text-foreground/30" />
                <p className="text-base font-medium text-foreground">Please sign in to view your cart</p>
                <p className="text-xs text-foreground/60 max-w-xs">
                  Sign in with Google using the button in the top navigation bar to manage your cart across devices.
                </p>
              </div>
            ) : isLoading ? (
              <div className="flex h-full items-center justify-center py-12">
                <p className="text-sm text-foreground/60">Loading your cart...</p>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 text-foreground/40">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Your cart is empty</h3>
                  <p className="text-xs text-foreground/60 mt-1">
                    Looks like you haven't added any products yet.
                  </p>
                </div>
                <Link
                  href="/products"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
                >
                  Explore Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {cartItems.map((item) => {
                  const product = item.products;
                  const itemPrice = product?.price || 0;
                  const formattedItemPrice = new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  }).format(itemPrice * item.quantity);

                  return (
                    <div key={item.id} className="flex gap-4 py-4 items-center">
                      {/* Product Image */}
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900">
                        {product?.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product.name || 'Product'}
                            fill
                            unoptimized
                            className="object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-slate-200 text-xs text-slate-400">
                            No image
                          </div>
                        )}
                      </div>

                      {/* Item Details */}
                      <div className="flex flex-1 flex-col justify-between min-w-0">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h4 className="text-sm font-semibold text-foreground truncate">
                              {product?.name || 'Product'}
                            </h4>
                            <button
                              type="button"
                              onClick={() => removeFromCart(item.id)}
                              className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 transition-colors p-1"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-foreground/60 mt-0.5">
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: 'USD',
                            }).format(itemPrice)}{' '}
                            each
                          </p>
                        </div>

                        {/* Quantity Controls & Subtotal */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-1 text-slate-600 hover:text-foreground dark:text-slate-300 transition-colors"
                              aria-label="Decrease quantity"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="w-8 text-center text-xs font-semibold text-foreground">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity + 1)}
                              className="p-1 text-slate-600 hover:text-foreground dark:text-slate-300 transition-colors"
                              aria-label="Increase quantity"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <span className="text-sm font-bold text-foreground">
                            {formattedItemPrice}
                          </span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Drawer Footer */}
          {user && cartItems.length > 0 && (
            <div className="border-t border-slate-200 p-6 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 space-y-4">
              <div className="flex items-center justify-between text-base font-semibold text-foreground">
                <span>Subtotal</span>
                <span className="text-lg font-bold text-blue-600 dark:text-blue-400">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  }).format(subtotal)}
                </span>
              </div>
              <p className="text-xs text-foreground/60">
                Shipping and taxes calculated at checkout.
              </p>

              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-bold text-white shadow-md hover:bg-blue-700 active:scale-[0.99] transition-all"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
