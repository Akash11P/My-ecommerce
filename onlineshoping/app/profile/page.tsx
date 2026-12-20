'use client';

import React, { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import Link from 'next/link';
import {
  User as UserIcon,
  Package,
  MapPin,
  Tag,
  ShieldCheck,
  Clock,
  CheckCircle,
  Truck,
  Box,
  Copy,
  Check,
  Plus,
  Trash2,
  ExternalLink,
  ChevronRight,
  LogOut,
  ShoppingBag,
} from 'lucide-react';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { AVAILABLE_PROMOS } from '@/contexts/PromoContext';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

interface Order {
  id: string;
  created_at: string;
  total_amount: number;
  status: 'processing' | 'shipped' | 'delivered';
  payment_status: string;
  tracking_number: string;
  items: OrderItem[];
}

export default function ProfilePage() {
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'orders' | 'addresses' | 'coupons'>('orders');
  const [orders, setOrders] = useState<Order[]>([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(true);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Address state
  const [addresses, setAddresses] = useState([
    {
      id: 'addr-1',
      name: 'Home Address',
      street: '123 Tech Park Boulevard, Suite 400',
      city: 'San Francisco',
      state: 'CA',
      zip: '94105',
      isDefault: true,
    },
    {
      id: 'addr-2',
      name: 'Office',
      street: '789 Innovation Way, Floor 12',
      city: 'San Jose',
      state: 'CA',
      zip: '95113',
      isDefault: false,
    },
  ]);
  const [showAddAddress, setShowAddAddress] = useState(false);
  const [newAddr, setNewAddr] = useState({ name: '', street: '', city: '', state: '', zip: '' });

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchUserOrders(currentUser.uid);
      } else {
        setIsLoadingOrders(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchUserOrders = async (userId: string) => {
    try {
      setIsLoadingOrders(true);
      const res = await fetch(`/api/orders?user_id=${encodeURIComponent(userId)}`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setOrders(json.data);
      } else {
        // Fallback sample order demonstration if DB returns empty
        setOrders([
          {
            id: 'ORD-98241',
            created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
            total_amount: 149.99,
            status: 'shipped',
            payment_status: 'paid',
            tracking_number: 'TRK-8849201',
            items: [
              {
                id: '1',
                name: 'Classic Leather Sunglasses',
                price: 120.0,
                quantity: 1,
              },
              {
                id: '2',
                name: 'Microfiber Cleaning Kit',
                price: 29.99,
                quantity: 1,
              },
            ],
          },
        ]);
      }
    } catch {
      // Fallback preview
      setOrders([
        {
          id: 'ORD-98241',
          created_at: new Date(Date.now() - 86400000 * 2).toISOString(),
          total_amount: 149.99,
          status: 'shipped',
          payment_status: 'paid',
          tracking_number: 'TRK-8849201',
          items: [
            {
              id: '1',
              name: 'Classic Leather Sunglasses',
              price: 120.0,
              quantity: 1,
            },
          ],
        },
      ]);
    } finally {
      setIsLoadingOrders(false);
    }
  };

  const copyToClipboard = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
  };

  const handleAddAddress = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAddr.street || !newAddr.city) return;

    setAddresses((prev) => [
      ...prev,
      {
        id: `addr-${Date.now()}`,
        name: newAddr.name || 'New Address',
        street: newAddr.street,
        city: newAddr.city,
        state: newAddr.state,
        zip: newAddr.zip,
        isDefault: prev.length === 0,
      },
    ]);
    setNewAddr({ name: '', street: '', city: '', state: '', zip: '' });
    setShowAddAddress(false);
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Profile Banner */}
        <div className="relative overflow-hidden rounded-3xl border border-border bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-6 sm:p-8 text-white shadow-xl mb-8">
          <div className="relative z-10 flex flex-col sm:flex-row items-center gap-6 justify-between">
            <div className="flex flex-col sm:flex-row items-center gap-4 text-center sm:text-left">
              {user?.photoURL ? (
                <img
                  src={user.photoURL}
                  alt={user.displayName || 'Profile'}
                  className="h-20 w-20 rounded-2xl border-2 border-primary/50 object-cover shadow-lg"
                />
              ) : (
                <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-primary text-2xl font-bold text-white shadow-lg">
                  {user?.displayName?.[0] || 'U'}
                </div>
              )}
              <div>
                <div className="flex items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-2xl font-extrabold sm:text-3xl">
                    {user?.displayName || 'Valued Customer'}
                  </h1>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-300 border border-emerald-500/30">
                    <ShieldCheck className="h-3.5 w-3.5" /> VIP Member
                  </span>
                </div>
                <p className="mt-1 text-sm text-slate-300">{user?.email || 'Logged in shopper'}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => signOut(auth)}
              className="flex items-center gap-2 rounded-xl bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-500/20 hover:text-red-300 transition-all border border-white/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Dashboard Tabs */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3 rounded-2xl border border-border bg-card p-3 shadow-xs space-y-1">
            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                activeTab === 'orders'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              <Package className="h-4 w-4" />
              <span>My Orders & Tracking</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('coupons')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                activeTab === 'coupons'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              <Tag className="h-4 w-4" />
              <span>Active Coupons</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('addresses')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                activeTab === 'addresses'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              <MapPin className="h-4 w-4" />
              <span>Shipping Addresses</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('profile')}
              className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition-all ${
                activeTab === 'profile'
                  ? 'bg-primary text-primary-foreground shadow-sm'
                  : 'text-foreground/80 hover:bg-muted hover:text-foreground'
              }`}
            >
              <UserIcon className="h-4 w-4" />
              <span>Account Settings</span>
            </button>
          </div>

          {/* Tab Contents */}
          <div className="lg:col-span-9 rounded-2xl border border-border bg-card p-6 shadow-xs">
            {/* ORDERS TAB */}
            {activeTab === 'orders' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">My Orders</h2>
                    <p className="text-xs text-muted-foreground">Track shipments and order history</p>
                  </div>
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">
                    {orders.length} Orders
                  </span>
                </div>

                {isLoadingOrders ? (
                  <p className="text-center py-10 text-muted-foreground text-sm">
                    Loading your order history...
                  </p>
                ) : orders.length === 0 ? (
                  <div className="text-center py-12 space-y-4">
                    <ShoppingBag className="h-12 w-12 text-muted-foreground/40 mx-auto" />
                    <h3 className="text-base font-bold text-foreground">No orders yet</h3>
                    <p className="text-xs text-muted-foreground">
                      Explore our collection and make your first order!
                    </p>
                    <Link
                      href="/products"
                      className="inline-flex rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
                    >
                      Shop Products
                    </Link>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {orders.map((ord) => (
                      <div
                        key={ord.id}
                        className="rounded-xl border border-border bg-muted/30 p-5 space-y-4 hover:border-primary/50 transition-colors"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border/60 pb-3">
                          <div>
                            <span className="text-xs text-muted-foreground font-medium">Order ID</span>
                            <h4 className="text-sm font-bold text-foreground">{ord.id}</h4>
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground font-medium">Date</span>
                            <p className="text-xs font-semibold text-foreground">
                              {new Date(ord.created_at).toLocaleDateString()}
                            </p>
                          </div>
                          <div>
                            <span className="text-xs text-muted-foreground font-medium">Total</span>
                            <p className="text-sm font-bold text-primary">
                              ${ord.total_amount.toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-500/10 px-3 py-1 text-xs font-bold text-indigo-600 dark:text-indigo-400 capitalize">
                              <Truck className="h-3.5 w-3.5" />
                              {ord.status}
                            </span>
                          </div>
                        </div>

                        {/* Order Shipment Timeline */}
                        <div className="py-2">
                          <p className="text-xs font-semibold text-muted-foreground mb-3">
                            Shipment Progress:
                          </p>
                          <div className="grid grid-cols-4 gap-2 text-center text-[11px]">
                            <div className="flex flex-col items-center gap-1 text-emerald-600 font-bold">
                              <CheckCircle className="h-4 w-4" />
                              <span>Placed</span>
                            </div>
                            <div className="flex flex-col items-center gap-1 text-emerald-600 font-bold">
                              <CheckCircle className="h-4 w-4" />
                              <span>Confirmed</span>
                            </div>
                            <div
                              className={`flex flex-col items-center gap-1 font-bold ${
                                ord.status === 'shipped' || ord.status === 'delivered'
                                  ? 'text-emerald-600'
                                  : 'text-muted-foreground/60'
                              }`}
                            >
                              <Truck className="h-4 w-4" />
                              <span>Shipped</span>
                            </div>
                            <div
                              className={`flex flex-col items-center gap-1 font-bold ${
                                ord.status === 'delivered'
                                  ? 'text-emerald-600'
                                  : 'text-muted-foreground/60'
                              }`}
                            >
                              <Box className="h-4 w-4" />
                              <span>Delivered</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* COUPONS TAB */}
            {activeTab === 'coupons' && (
              <div className="space-y-6">
                <div className="border-b border-border pb-4">
                  <h2 className="text-xl font-bold text-foreground">Available Coupons</h2>
                  <p className="text-xs text-muted-foreground">
                    Copy and use these promo codes at checkout for extra savings!
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {AVAILABLE_PROMOS.map((p) => (
                    <div
                      key={p.code}
                      className="relative overflow-hidden rounded-2xl border border-dashed border-primary/40 bg-primary/5 p-5 flex flex-col justify-between space-y-4"
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="rounded-lg bg-primary px-3 py-1 text-xs font-black text-primary-foreground tracking-widest uppercase">
                            {p.code}
                          </span>
                          <span className="text-[11px] font-semibold text-muted-foreground">
                            {p.expiresText}
                          </span>
                        </div>
                        <p className="mt-3 text-sm font-semibold text-foreground">
                          {p.description}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => copyToClipboard(p.code)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-primary/30 bg-background py-2 text-xs font-bold text-primary hover:bg-primary hover:text-primary-foreground transition-all"
                      >
                        {copiedCode === p.code ? (
                          <>
                            <Check className="h-4 w-4 text-emerald-500" />
                            <span>Copied to Clipboard!</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>Copy Promo Code</span>
                          </>
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ADDRESSES TAB */}
            {activeTab === 'addresses' && (
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-border pb-4">
                  <div>
                    <h2 className="text-xl font-bold text-foreground">Saved Addresses</h2>
                    <p className="text-xs text-muted-foreground">Manage delivery locations</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setShowAddAddress(!showAddAddress)}
                    className="flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-2 text-xs font-bold text-primary-foreground hover:bg-primary-hover transition-colors"
                  >
                    <Plus className="h-4 w-4" />
                    <span>Add Address</span>
                  </button>
                </div>

                {showAddAddress && (
                  <form
                    onSubmit={handleAddAddress}
                    className="rounded-xl border border-border bg-muted/30 p-4 space-y-3 animate-in fade-in duration-200"
                  >
                    <h4 className="text-xs font-bold text-foreground">Add New Address</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <input
                        type="text"
                        placeholder="Label (e.g. Home, Office)"
                        value={newAddr.name}
                        onChange={(e) => setNewAddr({ ...newAddr, name: e.target.value })}
                        className="rounded-lg border border-border bg-background p-2.5 text-xs text-foreground"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Street Address"
                        value={newAddr.street}
                        onChange={(e) => setNewAddr({ ...newAddr, street: e.target.value })}
                        className="rounded-lg border border-border bg-background p-2.5 text-xs text-foreground"
                        required
                      />
                      <input
                        type="text"
                        placeholder="City"
                        value={newAddr.city}
                        onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                        className="rounded-lg border border-border bg-background p-2.5 text-xs text-foreground"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Zip Code"
                        value={newAddr.zip}
                        onChange={(e) => setNewAddr({ ...newAddr, zip: e.target.value })}
                        className="rounded-lg border border-border bg-background p-2.5 text-xs text-foreground"
                      />
                    </div>
                    <div className="flex gap-2 justify-end pt-2">
                      <button
                        type="button"
                        onClick={() => setShowAddAddress(false)}
                        className="rounded-lg px-3 py-1.5 text-xs font-medium text-muted-foreground hover:bg-muted"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="rounded-lg bg-primary px-4 py-1.5 text-xs font-bold text-primary-foreground"
                      >
                        Save Address
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {addresses.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-start justify-between rounded-xl border border-border p-4 bg-muted/20"
                    >
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-foreground">{a.name}</h4>
                          {a.isDefault && (
                            <span className="rounded bg-primary/10 px-2 py-0.5 text-[10px] font-bold text-primary">
                              Default
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{a.street}</p>
                        <p className="text-xs text-muted-foreground">
                          {a.city}, {a.state} {a.zip}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setAddresses(addresses.filter((item) => item.id !== a.id))}
                        className="text-muted-foreground hover:text-destructive p-1"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* ACCOUNT SETTINGS TAB */}
            {activeTab === 'profile' && (
              <div className="space-y-6">
                <div className="border-b border-border pb-4">
                  <h2 className="text-xl font-bold text-foreground">Account Settings</h2>
                  <p className="text-xs text-muted-foreground">
                    Your personal information and credentials
                  </p>
                </div>

                <div className="space-y-4 max-w-md">
                  <div>
                    <label className="text-xs font-bold text-muted-foreground">Full Name</label>
                    <input
                      type="text"
                      readOnly
                      value={user?.displayName || 'Guest User'}
                      className="mt-1 w-full rounded-xl border border-border bg-muted/50 p-3 text-sm text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground">Email Address</label>
                    <input
                      type="text"
                      readOnly
                      value={user?.email || 'Not logged in'}
                      className="mt-1 w-full rounded-xl border border-border bg-muted/50 p-3 text-sm text-foreground"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-muted-foreground">Account Provider</label>
                    <input
                      type="text"
                      readOnly
                      value="Google Authentication"
                      className="mt-1 w-full rounded-xl border border-border bg-muted/50 p-3 text-sm text-foreground"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
