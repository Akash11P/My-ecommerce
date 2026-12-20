'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import { usePromo } from '@/contexts/PromoContext';
import { ShoppingBag, ArrowRight, Trash2, Plus, Minus, ArrowLeft, Tag, X, AlertCircle } from 'lucide-react';

export default function CartPage() {
  const { cartItems, isLoading, updateQuantity, removeFromCart, subtotal, user } = useCart();
  const { appliedPromo, promoError, applyPromo, removePromo, calculateDiscount } = usePromo();
  const [couponInput, setCouponInput] = useState('');

  const { discountAmount, shippingFee, finalTotal } = calculateDiscount(subtotal);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (applyPromo(couponInput, subtotal)) {
      setCouponInput('');
    }
  };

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
            className="inline-flex items-center gap-2 text-sm font-medium text-primary hover:text-primary-hover transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Continue Shopping</span>
          </Link>
        </div>

        {!user ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-semibold text-foreground">Please sign in to view your cart</h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Sign in with Google to view saved items and proceed to checkout.
            </p>
          </div>
        ) : isLoading ? (
          <div className="flex justify-center py-20">
            <p className="text-muted-foreground text-sm">Loading your cart items...</p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center my-8 space-y-4">
            <ShoppingBag className="h-12 w-12 text-muted-foreground" />
            <h2 className="text-xl font-semibold text-foreground">Your cart is empty</h2>
            <p className="text-sm text-muted-foreground max-w-md">
              Looks like you haven't added any items to your shopping cart yet.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Cart Items List */}
            <div className="lg:col-span-8 rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm divide-y divide-border">
              {cartItems.map((item) => {
                const product = item.products;
                const price = product?.price || 0;
                const totalItemPrice = price * item.quantity;

                return (
                  <div key={item.id} className="flex flex-row gap-4 py-4 items-center">
                    <div className="relative h-20 w-20 sm:h-24 sm:w-24 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                      {product?.image_url ? (
                        <Image
                          src={product.image_url}
                          alt={product.name ? `${product.name} product photo` : 'Shopping cart product photo'}
                          fill
                          unoptimized
                          className="object-cover object-center"
                        />
                      ) : (
                        <div className="flex h-full w-full items-center justify-center text-xs text-muted-foreground">
                          No Image
                        </div>
                      )}
                    </div>

                    <div className="flex flex-1 flex-col justify-between space-y-2 min-w-0">
                      <div className="flex justify-between items-start gap-2">
                        <div className="min-w-0">
                          <h3 className="text-sm sm:text-base font-bold text-foreground truncate">{product?.name}</h3>
                          <p className="text-xs text-muted-foreground">{product?.category}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-muted-foreground hover:text-destructive transition-colors p-2 min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg flex-shrink-0"
                          aria-label="Remove item"
                        >
                          <Trash2 className="h-5 w-5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex items-center rounded-lg border border-border bg-muted">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity - 1)}
                            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="h-4 w-4" />
                          </button>
                          <span className="w-8 text-center text-sm font-semibold text-foreground">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.id, item.quantity + 1)}
                            className="p-2 min-h-[36px] min-w-[36px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                            aria-label="Increase quantity"
                          >
                            <Plus className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="text-right">
                          <p className="text-sm sm:text-base font-extrabold text-foreground">
                            ${totalItemPrice.toFixed(2)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Order Summary & Coupon Sidebar */}
            <div className="lg:col-span-4 rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-foreground">Order Summary</h2>

              {/* Promo Code Input */}
              <div className="space-y-2 border-b border-border pb-4">
                <label className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Have a Promo Code?
                </label>
                {appliedPromo ? (
                  <div className="flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs">
                    <div className="flex items-center gap-2">
                      <Tag className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <span className="font-extrabold text-emerald-600 dark:text-emerald-400 uppercase">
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
                  <form onSubmit={handleApplyCoupon} className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={couponInput}
                        onChange={(e) => setCouponInput(e.target.value)}
                        placeholder="Enter code (e.g. WELCOME20)"
                        className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-xs text-foreground uppercase placeholder:normal-case placeholder:text-muted-foreground focus:border-primary focus:outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      className="rounded-xl bg-primary px-4 py-2.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
                    >
                      Apply
                    </button>
                  </form>
                )}

                {promoError && (
                  <p className="text-xs text-destructive flex items-center gap-1 font-medium">
                    <AlertCircle className="h-3.5 w-3.5" />
                    {promoError}
                  </p>
                )}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 text-sm border-b border-border pb-4">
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
                  <span className="font-semibold text-foreground">
                    {shippingFee === 0 ? <strong className="text-emerald-600">FREE</strong> : `$${shippingFee.toFixed(2)}`}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-center text-base font-extrabold text-foreground border-t border-border pt-4">
                <span>Total Amount</span>
                <span className="text-2xl text-primary">${finalTotal.toFixed(2)}</span>
              </div>

              <Link
                href="/checkout"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 text-base font-bold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-[0.99] transition-all"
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
