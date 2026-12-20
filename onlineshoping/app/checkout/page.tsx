'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import {
  AlertCircle,
  ArrowLeft,
  CreditCard,
  Loader2,
  Package,
  ShoppingBag,
  ShieldCheck,
  RotateCcw,
  XCircle,
  Tag,
  Check,
} from 'lucide-react';

interface FormErrors {
  name?: string;
  address?: string;
  city?: string;
  postalCode?: string;
  phone?: string;
}

interface RazorpayOrderResponse {
  razorpay_order_id?: string;
  amount?: number;
  currency?: string;
  key_id?: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailureResponse {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: string, cb: (response: RazorpayFailureResponse) => void) => void;
}

type RazorpayWindow = Window & {
  Razorpay?: new (options: Record<string, unknown>) => RazorpayInstance;
};

const loadRazorpayScript = (): Promise<boolean> => {
  return new Promise((resolve) => {
    if (typeof window !== 'undefined' && (window as RazorpayWindow).Razorpay) {
      resolve(true);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
};

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, subtotal, user, isLoading: isCartLoading, clearCart } = useCart();

  const [formData, setFormData] = useState({
    name: user?.displayName || '',
    address: '',
    city: '',
    postalCode: '',
    phone: '',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadingStatusText, setLoadingStatusText] = useState('Initializing order...');
  const [serverError, setServerError] = useState<string | null>(null);

  // Flipkart Coupon States
  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<{
    code: string;
    description: string;
    type: 'percent' | 'flat';
    value: number;
  } | null>(null);
  const [discountAmount, setDiscountAmount] = useState(0);
  const [couponError, setCouponError] = useState<string | null>(null);

  const handleApplyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    setCouponError(null);
    if (!code) {
      setCouponError('Please enter a coupon code.');
      return;
    }

    if (code === 'FLIPKART10') {
      const disc = Number((subtotal * 0.1).toFixed(2));
      setDiscountAmount(disc);
      setAppliedCoupon({
        code: 'FLIPKART10',
        description: '10% Flipkart Exclusive Discount',
        type: 'percent',
        value: 10,
      });
    } else if (code === 'WELCOME20') {
      const disc = Math.min(20, subtotal);
      setDiscountAmount(disc);
      setAppliedCoupon({
        code: 'WELCOME20',
        description: '$20 Welcome Savings',
        type: 'flat',
        value: 20,
      });
    } else if (code === 'SUPERFLIP') {
      const disc = Number((subtotal * 0.15).toFixed(2));
      setDiscountAmount(disc);
      setAppliedCoupon({
        code: 'SUPERFLIP',
        description: '15% SuperCoins Special Offer',
        type: 'percent',
        value: 15,
      });
    } else {
      setCouponError('Invalid promo code. Try FLIPKART10 or WELCOME20.');
    }
  };

  // States for Payment Retry Flow
  const [retryOrderData, setRetryOrderData] = useState<{
    orderId: string;
    razorpayData: RazorpayOrderResponse;
  } | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name as keyof FormErrors]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Full name is required';
    }
    if (!formData.address.trim()) {
      newErrors.address = 'Street address is required';
    }
    if (!formData.city.trim()) {
      newErrors.city = 'City is required';
    }
    if (!formData.postalCode.trim()) {
      newErrors.postalCode = 'Postal code is required';
    }
    if (!formData.phone.trim()) {
      newErrors.phone = 'Phone number is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Helper to re-verify order status from /api/order-status/[id] on payment close/failure
  const checkOrderStatusOnDismissOrFailure = async (
    orderId: string,
    customReason?: string
  ) => {
    setIsSubmitting(false);
    try {
      const res = await fetch(`/api/order-status/${encodeURIComponent(orderId)}`);
      const data = await res.json();
      if (data?.success && data?.status === 'paid') {
        router.push(`/order-confirmation/${orderId}`);
        return;
      }
    } catch (err) {
      console.error('Error checking order status:', err);
    }

    setServerError(
      customReason || 'Payment was not completed. You can try again.'
    );
  };

  // Helper to open Razorpay payment popup modal
  const openRazorpayPopup = (orderId: string, razorpayJson: RazorpayOrderResponse) => {
    const keyId =
      process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ||
      razorpayJson.key_id ||
      'rzp_test_dummy';

    const options = {
      key: keyId,
      amount: razorpayJson.amount,
      currency: razorpayJson.currency || 'INR',
      name: 'Store',
      description: `Order #${orderId.slice(0, 8)}`,
      image: '/favicon.ico',
      order_id: razorpayJson.razorpay_order_id,
      prefill: {
        name: formData.name,
        email: user?.email || '',
        contact: formData.phone,
      },
      theme: {
        color: '#2563eb',
      },
      handler: async function (response: RazorpayHandlerResponse) {
        try {
          setIsSubmitting(true);
          setLoadingStatusText('Verifying payment details...');
          const verifyRes = await fetch('/api/verify-razorpay-payment', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              order_id: orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            }),
          });
          const verifyJson = await verifyRes.json();
          if (verifyRes.ok && verifyJson.success) {
            clearCart();
            router.push(`/order-confirmation/${orderId}`);
          } else {
            await checkOrderStatusOnDismissOrFailure(
              orderId,
              verifyJson.error || 'Payment verification failed. You can try again.'
            );
          }
        } catch (err) {
          console.error('Error verifying payment:', err);
          await checkOrderStatusOnDismissOrFailure(
            orderId,
            'Payment verification failed. You can try again.'
          );
        }
      },
      modal: {
        ondismiss: function () {
          checkOrderStatusOnDismissOrFailure(
            orderId,
            'Payment was not completed. You can try again.'
          );
        },
      },
    };

    const RazorpayConstructor = (window as RazorpayWindow).Razorpay;
    if (!RazorpayConstructor) {
      setServerError('Razorpay payment window failed to initialize.');
      setIsSubmitting(false);
      return;
    }
    const rzp = new RazorpayConstructor(options);

    rzp.on('payment.failed', function (response: RazorpayFailureResponse) {
      console.error('Razorpay payment failed:', response.error);
      const desc =
        response.error?.description ||
        response.error?.reason ||
        'Payment failed';
      checkOrderStatusOnDismissOrFailure(
        orderId,
        `Payment failed: ${desc}. You can try again.`
      );
    });

    rzp.open();
  };

  const handleRetryPayment = () => {
    if (!retryOrderData) return;
    setServerError(null);
    setIsSubmitting(true);
    setLoadingStatusText('Reopening payment popup...');
    openRazorpayPopup(retryOrderData.orderId, retryOrderData.razorpayData);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError(null);

    if (!user) {
      setServerError('Please sign in to complete your checkout.');
      return;
    }

    if (cartItems.length === 0) {
      setServerError('Your cart is empty.');
      return;
    }

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setLoadingStatusText('Creating your order...');

    try {
      // 1. Create Order in Supabase DB
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_id: user.uid,
          cart_items: cartItems,
          shipping_name: formData.name,
          shipping_address: formData.address,
          shipping_city: formData.city,
          shipping_postal_code: formData.postalCode,
          shipping_phone: formData.phone,
          total_amount: Math.max(0, subtotal - discountAmount),
        }),
      });

      const json = await res.json();

      if (!res.ok || !json.success || !(json.orderId || json.id)) {
        setServerError(json.error || 'Failed to process order. Please try again.');
        setIsSubmitting(false);
        return;
      }

      const orderId = json.orderId || json.id;

      // 2. Load Razorpay Checkout Script
      setLoadingStatusText('Loading secure payment gateway...');
      const scriptLoaded = await loadRazorpayScript();
      if (!scriptLoaded) {
        setServerError('Razorpay SDK failed to load. Please check your internet connection.');
        setIsSubmitting(false);
        return;
      }

      // 3. Create Razorpay Order on server
      setLoadingStatusText('Setting up payment session...');
      const razorpayRes = await fetch('/api/create-razorpay-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ order_id: orderId }),
      });

      const razorpayJson = await razorpayRes.json();

      if (!razorpayRes.ok || !razorpayJson.success || !razorpayJson.razorpay_order_id) {
        console.warn('Razorpay order creation fallback, redirecting:', razorpayJson.error);
        clearCart();
        router.push(`/order-confirmation/${orderId}`);
        return;
      }

      // Store retry info in case payment popup is closed or fails
      setRetryOrderData({
        orderId,
        razorpayData: razorpayJson,
      });

      // 4. Open Razorpay Payment Modal
      setLoadingStatusText('Opening payment popup...');
      openRazorpayPopup(orderId, razorpayJson);
    } catch (err) {
      console.error('Checkout error:', err);
      setServerError('An error occurred during checkout. Please try again.');
      setIsSubmitting(false);
    }
  };

  if (isCartLoading) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <main className="container mx-auto flex-1 flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground relative">
      <Navbar />

      {/* Themed Loading Overlay during payment popup load */}
      {isSubmitting && (
        <div className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-background/80 backdrop-blur-md transition-all duration-300">
          <div className="flex flex-col items-center rounded-2xl border border-border bg-card text-card-foreground p-8 shadow-2xl max-w-sm text-center">
            <div className="relative mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <Loader2 className="h-7 w-7 animate-spin text-primary" />
            </div>
            <h3 className="text-lg font-bold text-foreground">Secure Checkout</h3>
            <p className="mt-2 text-sm text-muted-foreground">{loadingStatusText}</p>
            <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
              <span>Encrypted with 256-bit SSL</span>
            </div>
          </div>
        </div>
      )}

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="mb-6">
          <Link
            href="/cart"
            className="inline-flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Cart</span>
          </Link>
        </div>

        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Checkout
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Please enter your shipping information to complete your order.
          </p>
        </div>

        {!user ? (
          <div className="rounded-2xl border border-border bg-card text-card-foreground p-8 text-center my-8 shadow-sm">
            <ShoppingBag className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
            <h3 className="text-lg font-bold text-foreground">Sign In Required</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto">
              Please sign in with your Google account to proceed with checkout.
            </p>
          </div>
        ) : cartItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-border p-12 text-center my-8">
            <Package className="mx-auto h-12 w-12 text-muted-foreground mb-3" />
            <h3 className="text-lg font-bold text-foreground">Your Cart is Empty</h3>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm mx-auto mb-6">
              Add some items to your cart before proceeding to checkout.
            </p>
            <Link
              href="/products"
              className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
            {/* Form Section */}
            <div className="lg:col-span-7 rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm">
              <h2 className="text-lg font-bold text-foreground border-b border-border pb-4 mb-6">
                Shipping Information
              </h2>

              {/* Clear Themed Error Message & Try Again Button */}
              {serverError && (
                <div className="mb-6 rounded-2xl border border-destructive/20 bg-destructive/10 p-5 text-destructive shadow-sm">
                  <div className="flex items-start gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-full bg-destructive/10 text-destructive flex-shrink-0 mt-0.5">
                      <XCircle className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-destructive">
                        Payment Not Completed
                      </h4>
                      <p className="mt-1 text-sm leading-relaxed">{serverError}</p>

                      {retryOrderData && (
                        <div className="mt-4 pt-2">
                          <button
                            type="button"
                            onClick={handleRetryPayment}
                            className="inline-flex items-center gap-2 rounded-xl bg-destructive px-4 py-2.5 text-sm font-semibold text-destructive-foreground shadow-md hover:bg-destructive-hover active:scale-95 transition-all"
                          >
                            <RotateCcw className="h-4 w-4" />
                            <span>Try Again</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-foreground mb-1">
                    Full Name *
                  </label>
                  <input
                    type="text"
                    id="name"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="John Doe"
                    className={`w-full rounded-xl border px-4 py-2.5 min-h-[44px] text-base sm:text-sm bg-background transition-colors focus:outline-none focus:ring-2 ${
                      errors.name
                        ? 'border-destructive focus:ring-destructive'
                        : 'border-border focus:ring-primary'
                    }`}
                  />
                  {errors.name && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>{errors.name}</span>
                    </div>
                  )}
                </div>

                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-foreground mb-1">
                    Street Address *
                  </label>
                  <input
                    type="text"
                    id="address"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="123 Main Street, Apt 4B"
                    className={`w-full rounded-xl border px-4 py-2.5 min-h-[44px] text-base sm:text-sm bg-background transition-colors focus:outline-none focus:ring-2 ${
                      errors.address
                        ? 'border-destructive focus:ring-destructive'
                        : 'border-border focus:ring-primary'
                    }`}
                  />
                  {errors.address && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>{errors.address}</span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="city" className="block text-sm font-medium text-foreground mb-1">
                      City *
                    </label>
                    <input
                      type="text"
                      id="city"
                      name="city"
                      value={formData.city}
                      onChange={handleChange}
                      placeholder="New York"
                      className={`w-full rounded-xl border px-4 py-2.5 min-h-[44px] text-base sm:text-sm bg-background transition-colors focus:outline-none focus:ring-2 ${
                        errors.city
                          ? 'border-destructive focus:ring-destructive'
                          : 'border-border focus:ring-primary'
                      }`}
                    />
                    {errors.city && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-destructive">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>{errors.city}</span>
                      </div>
                    )}
                  </div>

                  <div>
                    <label htmlFor="postalCode" className="block text-sm font-medium text-foreground mb-1">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      id="postalCode"
                      name="postalCode"
                      value={formData.postalCode}
                      onChange={handleChange}
                      placeholder="10001"
                      className={`w-full rounded-xl border px-4 py-2.5 min-h-[44px] text-base sm:text-sm bg-background transition-colors focus:outline-none focus:ring-2 ${
                        errors.postalCode
                          ? 'border-destructive focus:ring-destructive'
                          : 'border-border focus:ring-primary'
                      }`}
                    />
                    {errors.postalCode && (
                      <div className="flex items-center gap-1.5 mt-1.5 text-xs text-destructive">
                        <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                        <span>{errors.postalCode}</span>
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <label htmlFor="phone" className="block text-sm font-medium text-foreground mb-1">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phone"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="+1 (555) 000-0000"
                    className={`w-full rounded-xl border px-4 py-2.5 min-h-[44px] text-base sm:text-sm bg-background transition-colors focus:outline-none focus:ring-2 ${
                      errors.phone
                        ? 'border-destructive focus:ring-destructive'
                        : 'border-border focus:ring-primary'
                    }`}
                  />
                  {errors.phone && (
                    <div className="flex items-center gap-1.5 mt-1.5 text-xs text-destructive">
                      <AlertCircle className="h-3.5 w-3.5 flex-shrink-0" />
                      <span>{errors.phone}</span>
                    </div>
                  )}
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 min-h-[48px] text-base font-bold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-[0.99] disabled:opacity-50 transition-all"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" />
                        <span>Processing Order...</span>
                      </>
                    ) : (
                      <>
                        <CreditCard className="h-5 w-5" />
                        <span>Place Order & Pay</span>
                      </>
                    )}
                  </button>
                </div>
              </form>
            </div>

            {/* Order Items & Summary */}
            <div className="lg:col-span-5 rounded-2xl border border-border bg-card text-card-foreground p-6 shadow-sm space-y-6">
              <h2 className="text-lg font-bold text-foreground border-b border-border pb-4">
                Order Summary ({cartItems.length} {cartItems.length === 1 ? 'item' : 'items'})
              </h2>

              <div className="divide-y divide-border max-h-[320px] overflow-y-auto pr-1">
                {cartItems.map((item) => {
                  const product = item.products;
                  const itemTotal = (product?.price || 0) * item.quantity;
                  return (
                    <div key={item.id} className="flex gap-4 py-3 items-center">
                      <div className="relative h-16 w-16 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                        {product?.image_url ? (
                          <Image
                            src={product.image_url}
                            alt={product?.name ? `${product.name} summary item thumbnail` : 'Checkout item thumbnail'}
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
                          {product?.name}
                        </h4>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          Qty: {item.quantity} ×{' '}
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                          }).format(product?.price || 0)}
                        </p>
                      </div>
                      <span className="text-sm font-bold text-foreground">
                        {new Intl.NumberFormat('en-US', {
                          style: 'currency',
                          currency: 'USD',
                        }).format(itemTotal)}
                      </span>
                    </div>
                  );
                })}
              </div>

              {/* Flipkart Promo Coupons & Discounts */}
              <div className="rounded-xl border border-border bg-muted/40 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider text-foreground flex items-center gap-1.5">
                    <Tag className="h-3.5 w-3.5 text-primary" />
                    Flipkart Coupons & Offers
                  </span>
                  {appliedCoupon && (
                    <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 px-2.5 py-0.5 rounded-full">
                      {appliedCoupon.code} Applied
                    </span>
                  )}
                </div>

                {appliedCoupon ? (
                  <div className="flex items-center justify-between rounded-lg bg-emerald-500/10 border border-emerald-500/20 px-3 py-2 text-xs">
                    <div className="flex items-center gap-2">
                      <Check className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                      <div>
                        <p className="font-bold text-emerald-700 dark:text-emerald-300">
                          {appliedCoupon.code} (-
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                          }).format(discountAmount)}
                          )
                        </p>
                        <p className="text-[11px] text-muted-foreground">{appliedCoupon.description}</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setAppliedCoupon(null);
                        setDiscountAmount(0);
                        setCouponInput('');
                      }}
                      className="text-muted-foreground hover:text-destructive font-bold text-xs p-1"
                    >
                      Remove
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <div className="flex gap-2">
                      <input
                        type="text"
                        placeholder="Enter Promo Code..."
                        value={couponInput}
                        onChange={(e) => {
                          setCouponInput(e.target.value.toUpperCase());
                          setCouponError(null);
                        }}
                        className="flex-1 rounded-lg border border-border bg-background px-3 py-1.5 text-xs font-semibold text-foreground uppercase focus:border-primary focus:outline-none"
                      />
                      <button
                        type="button"
                        onClick={handleApplyCoupon}
                        className="rounded-lg bg-primary px-3.5 py-1.5 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
                      >
                        Apply
                      </button>
                    </div>

                    {couponError && (
                      <p className="text-[11px] font-semibold text-destructive">{couponError}</p>
                    )}

                    {/* Available Coupon Chips */}
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {[
                        { code: 'FLIPKART10', label: '10% OFF' },
                        { code: 'WELCOME20', label: '$20 OFF' },
                        { code: 'SUPERFLIP', label: '15% OFF' },
                      ].map((c) => (
                        <button
                          key={c.code}
                          type="button"
                          onClick={() => {
                            setCouponInput(c.code);
                            setCouponError(null);
                          }}
                          className="rounded-md border border-border bg-card px-2 py-1 text-[11px] font-bold text-foreground/80 hover:border-primary hover:text-primary transition-colors"
                        >
                          {c.code} ({c.label})
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2 border-t border-border pt-4 text-sm">
                <div className="flex justify-between text-muted-foreground">
                  <span>Subtotal</span>
                  <span className="font-semibold text-foreground">
                    {new Intl.NumberFormat('en-US', {
                      style: 'currency',
                      currency: 'USD',
                    }).format(subtotal)}
                  </span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                    <span>Discount ({appliedCoupon?.code})</span>
                    <span>
                      -
                      {new Intl.NumberFormat('en-US', {
                        style: 'currency',
                        currency: 'USD',
                      }).format(discountAmount)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between text-muted-foreground">
                  <span>Shipping</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">Free</span>
                </div>
              </div>

              <div className="flex justify-between text-base font-extrabold text-foreground border-t border-border pt-4">
                <span>Total Amount</span>
                <span className="text-xl text-primary">
                  {new Intl.NumberFormat('en-US', {
                    style: 'currency',
                    currency: 'USD',
                  }).format(Math.max(0, subtotal - discountAmount))}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
