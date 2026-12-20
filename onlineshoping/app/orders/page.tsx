'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { onAuthStateChanged, User, signInWithPopup } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useCart } from '@/contexts/CartContext';
import {
  Package,
  Search,
  Filter,
  CheckCircle2,
  Clock,
  Truck,
  AlertCircle,
  ChevronRight,
  RotateCcw,
  ShoppingBag,
  ExternalLink,
  MapPin,
  LogIn,
  Loader2,
} from 'lucide-react';

interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  products?: {
    id?: string;
    name?: string;
    image_url?: string;
    category?: string;
    slug?: string;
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

export default function OrdersPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [orders, setOrders] = useState<OrderDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [reorderLoading, setReorderLoading] = useState<string | null>(null);

  const { addToCart } = useCart();

  // Monitor Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthLoading(false);
      if (currentUser) {
        fetchOrders(currentUser.uid);
      } else {
        const guestUserId = localStorage.getItem('ecom_guest_user_id');
        if (guestUserId) {
          fetchOrders(guestUserId);
        } else {
          setOrders([]);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const fetchOrders = async (userId: string) => {
    try {
      setLoading(true);
      const res = await fetch(`/api/orders?user_id=${encodeURIComponent(userId)}`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setOrders(json.data);
      } else {
        setOrders([]);
      }
    } catch (err) {
      console.error('Failed to fetch user orders:', err);
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSignIn = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Sign-in error:', err);
    }
  };

  const handleReorder = async (order: OrderDetails) => {
    setReorderLoading(order.id);
    try {
      for (const item of order.order_items) {
        const prodId = item.products?.id || item.product_id;
        if (prodId) {
          await addToCart(prodId, item.quantity);
        }
      }
    } catch (err) {
      console.error('Reorder error:', err);
    } finally {
      setReorderLoading(null);
    }
  };

  // Filter Orders
  const filteredOrders = orders.filter((order) => {
    // Status Filter
    if (statusFilter !== 'all') {
      const status = (order.status || '').toLowerCase();
      if (statusFilter === 'on_the_way' && !['pending', 'processing', 'shipped'].includes(status)) {
        return false;
      }
      if (statusFilter === 'delivered' && status !== 'delivered') {
        return false;
      }
      if (statusFilter === 'cancelled' && status !== 'cancelled') {
        return false;
      }
    }

    // Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchId = order.id.toLowerCase().includes(q);
      const matchProduct = order.order_items?.some((item) =>
        item.products?.name?.toLowerCase().includes(q)
      );
      return matchId || matchProduct;
    }

    return true;
  });

  const getStatusBadge = (status: string) => {
    const s = (status || 'pending').toLowerCase();
    switch (s) {
      case 'delivered':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5" />
            Delivered
          </span>
        );
      case 'shipped':
      case 'out_for_delivery':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 px-3 py-1 text-xs font-bold text-blue-600 dark:text-blue-400">
            <Truck className="h-3.5 w-3.5" />
            On the way
          </span>
        );
      case 'cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-500/10 px-3 py-1 text-xs font-bold text-rose-600 dark:text-rose-400">
            <AlertCircle className="h-3.5 w-3.5" />
            Cancelled
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 px-3 py-1 text-xs font-bold text-amber-600 dark:text-amber-400">
            <Clock className="h-3.5 w-3.5" />
            Processing
          </span>
        );
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Flipkart style Page Title */}
        <div className="mb-6 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between border-b border-border pb-5">
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl text-foreground flex items-center gap-2.5">
              <Package className="h-7 w-7 text-primary" />
              <span>My Orders</span>
            </h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Track, view details, and manage your recent purchases
            </p>
          </div>
          {user && (
            <div className="text-xs text-muted-foreground bg-muted/60 rounded-xl px-3 py-2 border border-border flex items-center gap-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Signed in as <strong className="text-foreground">{user.displayName || user.email}</strong></span>
            </div>
          )}
        </div>

        {/* Guest user notice */}
        {!authLoading && !user && orders.length === 0 && (
          <div className="mb-8 flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card p-10 text-center shadow-sm">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary mb-4">
              <LogIn className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground">Sign in to view your order history</h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-md">
              Sign in with your Google account to access all your past orders, delivery tracking, and invoice details.
            </p>
            <button
              type="button"
              onClick={handleSignIn}
              className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors"
            >
              <LogIn className="h-4 w-4" />
              Sign in with Google
            </button>
          </div>
        )}

        {/* Filter & Search Bar */}
        {(user || orders.length > 0) && (
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            {/* Search input */}
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                placeholder="Search by order ID or product name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full rounded-xl border border-border bg-card py-2.5 pl-10 pr-4 text-sm font-medium text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
              />
            </div>

            {/* Flipkart-style Status Filter Tabs */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
              <span className="text-xs font-semibold text-muted-foreground mr-1 hidden md:inline-flex items-center gap-1">
                <Filter className="h-3.5 w-3.5" /> Filter:
              </span>
              {[
                { id: 'all', label: 'All Orders' },
                { id: 'on_the_way', label: 'On the Way' },
                { id: 'delivered', label: 'Delivered' },
                { id: 'cancelled', label: 'Cancelled' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setStatusFilter(tab.id)}
                  className={`rounded-xl px-4 py-2 text-xs font-bold whitespace-nowrap transition-all ${
                    statusFilter === tab.id
                      ? 'bg-primary text-primary-foreground shadow-sm'
                      : 'bg-card text-foreground/80 hover:bg-muted hover:text-foreground border border-border'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Orders List / State Loading / Empty State */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm font-medium">Loading your orders...</p>
          </div>
        ) : filteredOrders.length === 0 && (user || orders.length > 0) ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card py-16 text-center my-4 space-y-4">
            <ShoppingBag className="h-14 w-14 text-muted-foreground/60" />
            <h3 className="text-lg font-bold text-foreground">No orders found</h3>
            <p className="text-sm text-muted-foreground max-w-sm">
              {searchQuery || statusFilter !== 'all'
                ? 'Try matching your search term or changing your filter criteria.'
                : 'You have not placed any orders yet. Start exploring our store today!'}
            </p>
            <Link
              href="/products"
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground hover:bg-primary-hover transition-colors shadow-sm"
            >
              Explore Products
              <ChevronRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {filteredOrders.map((order) => {
              const orderDate = new Date(order.created_at).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'short',
                day: 'numeric',
              });

              return (
                <div
                  key={order.id}
                  className="group overflow-hidden rounded-2xl border border-border bg-card text-card-foreground shadow-sm transition-all hover:shadow-md"
                >
                  {/* Card Top Banner: Order Meta */}
                  <div className="flex flex-wrap items-center justify-between border-b border-border bg-muted/40 px-5 py-3.5 text-xs sm:text-sm gap-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-1">
                      <div>
                        <span className="text-muted-foreground block text-[11px] font-semibold uppercase tracking-wider">
                          ORDER PLACED
                        </span>
                        <span className="font-bold text-foreground">{orderDate}</span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[11px] font-semibold uppercase tracking-wider">
                          TOTAL
                        </span>
                        <span className="font-extrabold text-primary">
                          {new Intl.NumberFormat('en-US', {
                            style: 'currency',
                            currency: 'USD',
                          }).format(order.total_amount)}
                        </span>
                      </div>
                      <div>
                        <span className="text-muted-foreground block text-[11px] font-semibold uppercase tracking-wider">
                          SHIP TO
                        </span>
                        <span className="font-bold text-foreground truncate max-w-[140px] block">
                          {order.shipping_name || 'Customer'}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      {getStatusBadge(order.status)}
                      <span className="hidden font-mono text-xs text-muted-foreground sm:inline-block">
                        ID: {order.id.slice(0, 8)}...
                      </span>
                    </div>
                  </div>

                  {/* Card Content: Item List */}
                  <div className="divide-y divide-border/60 p-5 space-y-4">
                    {order.order_items?.map((item) => {
                      const product = item.products;
                      return (
                        <div
                          key={item.id}
                          className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pt-4 first:pt-0"
                        >
                          <div className="flex items-center gap-4 flex-1 min-w-0">
                            {/* Product Thumbnail */}
                            <div className="relative h-20 w-20 flex-shrink-0 overflow-hidden rounded-xl border border-border bg-muted">
                              {product?.image_url ? (
                                <Image
                                  src={product.image_url}
                                  alt={product?.name || 'Product thumbnail'}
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

                            {/* Product Details */}
                            <div className="flex-1 min-w-0">
                              <h4 className="text-base font-bold text-foreground truncate group-hover:text-primary transition-colors">
                                {product?.name || 'Item'}
                              </h4>
                              {product?.category && (
                                <p className="text-xs text-muted-foreground font-medium capitalize mt-0.5">
                                  Category: {product.category}
                                </p>
                              )}
                              <p className="text-xs text-foreground/80 mt-1 font-semibold">
                                Quantity: {item.quantity} ×{' '}
                                {new Intl.NumberFormat('en-US', {
                                  style: 'currency',
                                  currency: 'USD',
                                }).format(item.price)}
                              </p>
                            </div>
                          </div>

                          {/* Subtotal for item */}
                          <div className="text-right flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto border-t border-border/40 sm:border-0 pt-2 sm:pt-0">
                            <span className="text-xs text-muted-foreground sm:hidden font-medium">
                              Subtotal
                            </span>
                            <span className="text-base font-extrabold text-foreground">
                              {new Intl.NumberFormat('en-US', {
                                style: 'currency',
                                currency: 'USD',
                              }).format(item.price * item.quantity)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Card Footer Actions (Flipkart Buttons) */}
                  <div className="flex flex-wrap items-center justify-between border-t border-border bg-muted/20 px-5 py-3.5 gap-3">
                    <div className="flex items-center gap-2 text-xs text-muted-foreground font-medium">
                      <MapPin className="h-3.5 w-3.5 text-primary" />
                      <span className="truncate max-w-[280px]">
                        Deliver to: {order.shipping_address ? `${order.shipping_address}, ${order.shipping_city}` : 'Default Address'}
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                      {/* Buy Again button */}
                      <button
                        type="button"
                        onClick={() => handleReorder(order)}
                        disabled={reorderLoading === order.id}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3.5 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors focus:outline-none shadow-sm disabled:opacity-50 min-h-[38px]"
                      >
                        {reorderLoading === order.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin text-primary" />
                        ) : (
                          <RotateCcw className="h-3.5 w-3.5 text-primary" />
                        )}
                        <span>Buy Again</span>
                      </button>

                      {/* View Order / Track Order */}
                      <Link
                        href={`/order-confirmation/${order.id}`}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors min-h-[38px]"
                      >
                        <Truck className="h-3.5 w-3.5" />
                        <span>Track & Details</span>
                        <ChevronRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
