'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { X, Plus, Minus, Trash2, ShoppingBag, ArrowRight, Tag, Check, AlertCircle } from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { usePromo } from '@/contexts/PromoContext';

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

  const { appliedPromo, promoError, applyPromo, removePromo, calculateDiscount } = usePromo();
  const [couponInput, setCouponInput] = useState('');

  const { discountAmount, shippingFee, finalTotal } = calculateDiscount(subtotal);

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromo(couponInput, subtotal)) {
      setCouponInput('');
    }
  };

  if (!isCartOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-background/80 backdrop-blur-sm transition-opacity duration-200"
        onClick={() => setIsCartOpen(false)}
      />

      <div className="fixed inset-y-0 right-0 flex max-w-full pl-4 sm:pl-10">
        <div className="w-screen max-w-md border-l border-border bg-card text-card-foreground shadow-2xl flex flex-col transition-all duration-300">
          {/* Drawer Header */}
          <div className="flex items-center justify-between border-b border-border px-6 py-4">
            <div className="flex items-center gap-2">
              <ShoppingBag className="h-5 w-5 text-primary" />
              <h2 className="text-lg font-bold text-foreground">Your Shopping Cart</h2>
            </div>
            <button
              type="button"
              onClick={() => setIsCartOpen(false)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              aria-label="Close cart drawer"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Drawer Body */}
          <div className="flex-1 overflow-y-auto px-6 py-4">
            {!user ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-3">
                <ShoppingBag className="h-12 w-12 text-muted-foreground/40" />
                <p className="text-base font-medium text-foreground">Please sign in to view your cart</p>
                <p className="text-xs text-muted-foreground max-w-xs">
                  Sign in with Google using the button in the top navigation bar to manage your cart across devices.
                </p>
              </div>
            ) : isLoading ? (
              <div className="flex h-full items-center justify-center py-12">
                <p className="text-sm text-muted-foreground">Loading your cart...</p>
              </div>
            ) : cartItems.length === 0 ? (
              <div className="flex h-full flex-col items-center justify-center text-center py-12 space-y-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-muted text-muted-foreground">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <div>
                  <h3 className="text-base font-semibold text-foreground">Your cart is empty</h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    Looks like you haven't added any products yet.
                  </p>
                </div>
                <Link
                  href="/products"
                  onClick={() => setIsCartOpen(false)}
                  className="inline-flex items-center justify-center rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover transition-colors"
                >
                  Explore Products
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-border">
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
                      <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                        {product?.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product.name ? `${product.name} item thumbnail` : 'Product thumbnail'}
                            fill
                            unoptimized
                            className="object-cover object-center"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center bg-muted text-xs text-muted-foreground">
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
                              className="text-muted-foreground hover:text-destructive transition-colors p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg"
                              aria-label="Remove item"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </div>
                          <p className="text-xs text-muted-foreground mt-0.5">
                            {new Intl.NumberFormat('en-US', {
                              style: 'currency',
                              currency: 'USD',
                            }).format(itemPrice)}{' '}
                            each
                          </p>
                        </div>

                        {/* Quantity Controls & Subtotal */}
                        <div className="flex items-center justify-between mt-3">
                          <div className="flex items-center rounded-lg border border-border bg-muted">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.id, item.quantity - 1)}
                              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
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
                              className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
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

          {/* Drawer Footer with Promo Code Section */}
          {user && cartItems.length > 0 && (
            <div className="border-t border-border p-5 bg-muted/30 space-y-3">
              {/* Promo Code Input */}
              <div className="space-y-1.5">
                {appliedPromo ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <span className="font-bold text-emerald-600 dark:text-emerald-400 uppercase">
                          {appliedPromo.code}
                        </span>
                        <p className="text-[11px] text-muted-foreground">{appliedPromo.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={removePromo}
                      className="text-muted-foreground hover:text-destructive p-1"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>
                ) : (
                  <form onSubmit={handleApply} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Promo Code (WELCOME20)"
                        className="w-full rounded-xl border border-border bg-background py-2 pl-9 pr-3 text-xs text-foreground uppercase placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-primary px-3 py-2 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {promoError && (
                  <p className="text-[11px] text-destructive flex items-center gap-1 font-medium">
                    <AlertCircle className="h-3 w-3" />
                    {promoError}
                  </p>
                )}
              </div>

              {/* Price Calculations */}
              <div className="space-y-2 text-xs border-t border-border/60 pt-3">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">${subtotal.toFixed(2)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex justify-between font-semibold text-emerald-600 dark:text-emerald-400">
                    <span>Discount ({appliedPromo?.code})</span>
                    <span>-${discountAmount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between text-muted-foreground">
                  <span>Estimated Shipping</span>
                  <span>{shippingFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${shippingFee.toFixed(2)}`}</span>
                </div>

                <div className="flex justify-between items-center text-sm font-extrabold text-foreground border-t border-border/60 pt-2">
                  <span>Total Amount</span>
                  <span className="text-base text-primary">${finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <Link
                href="/cart"
                onClick={() => setIsCartOpen(false)}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-[0.99] transition-all"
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
