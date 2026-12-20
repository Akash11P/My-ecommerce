'use client';

import { useState, useEffect } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import AdminCard, { AdminProductCardProps } from '@/components/AdminCard';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { 
  getAdminSessionStatus, 
  setAdminSessionStatus, 
  getActiveAdminPasskey,
  updateAdminPasskey,
  verifyAdminPasskey 
} from '@/lib/adminAuth';

import { 
  ShieldCheck, 
  Plus, 
  FileText, 
  Tag, 
  RefreshCw,
  Search,
  Lock,
  KeyRound,
  LogOut,
  AlertCircle,
  X,
  PackageCheck,
  ShoppingBag,
  CheckCircle,
  Key
} from 'lucide-react';

interface NewProductForm {
  name: string;
  category: string;
  price: string;
  stock: string;
  image_url: string;
  tryon_type: 'face' | 'none';
}

const DEFAULT_PLACEHOLDER_IMAGE = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="400" height="400"><rect width="400" height="400" fill="#f1f5f9"/><rect x="145" y="135" width="110" height="90" rx="12" fill="none" stroke="#94a3b8" stroke-width="8"/><circle cx="175" cy="165" r="10" fill="#94a3b8"/><path d="M155 215 L188 182 L212 204 L230 188 L245 215 Z" fill="#94a3b8"/><text x="200" y="265" text-anchor="middle" font-family="sans-serif" font-size="18" font-weight="600" fill="#64748b">No Image</text></svg>'
)}`;

const AUTO_IMAGE_MATCHERS: Array<{ keywords: string[]; url: string }> = [
  {
    keywords: ['headset', 'headphone', 'earphone', 'earbud', 'audio'],
    url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['mouse'],
    url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['keyboard'],
    url: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['speaker'],
    url: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['watch', 'tracker'],
    url: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['sunglass', 'aviator', 'wayfarer'],
    url: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['glass', 'eyewear', 'frame'],
    url: 'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['backpack', 'bag'],
    url: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['bottle', 'flask'],
    url: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
  },
  {
    keywords: ['shirt', 't-shirt', 'tee', 'apparel'],
    url: 'https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=800&auto=format&fit=crop&q=60',
  },
];

function getAutoImageForTitle(title: string): string {
  const normalized = title.toLowerCase();
  for (const matcher of AUTO_IMAGE_MATCHERS) {
    if (matcher.keywords.some((kw) => normalized.includes(kw))) {
      return matcher.url;
    }
  }
  return '';
}

const INITIAL_PRODUCTS: Array<Omit<AdminProductCardProps, 'type'>> = [
  {
    id: 'classic-black-wayfarer',
    name: 'Classic Black Wayfarer Sunglasses',
    category: 'Sunglasses',
    price: 89.0,
    stock: 24,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
    slug: 'classic-black-wayfarer',
  },
  {
    id: 'designer-gold-round-sunglasses',
    name: 'Designer Gold Round Sunglasses',
    category: 'Sunglasses',
    price: 135.0,
    stock: 4,
    status: 'Low Stock',
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=60',
    slug: 'designer-gold-round-sunglasses',
  },
  {
    id: 'minimalist-leather-watch',
    name: 'Minimalist Leather Watch',
    category: 'Accessories',
    price: 149.99,
    stock: 0,
    status: 'Out of Stock',
    image: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    slug: 'minimalist-leather-watch',
  },
  {
    id: 'wireless-noise-canceling-headphones',
    name: 'Wireless Noise-Canceling Headphones',
    category: 'Electronics',
    price: 299.0,
    stock: 18,
    status: 'In Stock',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    slug: 'wireless-noise-canceling-headphones',
  },
];

const RECENT_ORDERS = [
  { id: 'ORD-9821', customer: 'Alex Johnson', items: 2, total: 224.00, status: 'Processing', date: '2026-10-05' },
  { id: 'ORD-9820', customer: 'Sarah Miller', items: 1, total: 135.00, status: 'Shipped', date: '2026-10-04' },
  { id: 'ORD-9819', customer: 'David Smith', items: 3, total: 498.99, status: 'Delivered', date: '2026-10-04' },
  { id: 'ORD-9818', customer: 'Emma Watson', items: 1, total: 89.00, status: 'Pending', date: '2026-10-03' },
];

export default function AdminPage() {
  const [isAdminAuthorized, setIsAdminAuthorized] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [passkeyInput, setPasskeyInput] = useState('');
  const [passkeyError, setPasskeyError] = useState('');
  const [isCheckingAuth, setIsCheckingAuth] = useState(true);

  const [products, setProducts] = useState<Array<Omit<AdminProductCardProps, 'type'>>>(INITIAL_PRODUCTS);
  const [orders, setOrders] = useState(RECENT_ORDERS);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'all' | 'low-stock' | 'out-of-stock'>('all');
  const [viewSection, setViewSection] = useState<'products' | 'orders'>('products');
  const [notification, setNotification] = useState<string | null>(null);

  // Add Product Modal State
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isImageManuallyEdited, setIsImageManuallyEdited] = useState(false);
  const [newProduct, setNewProduct] = useState<NewProductForm>({
    name: '',
    category: 'Electronics',
    price: '',
    stock: '15',
    image_url: '',
    tryon_type: 'none',
  });

  // Change Password Modal State
  const [isPasskeyModalOpen, setIsPasskeyModalOpen] = useState(false);
  const [newPasskeyInput, setNewPasskeyInput] = useState('');
  const [confirmPasskeyInput, setConfirmPasskeyInput] = useState('');
  const [passkeyChangeError, setPasskeyChangeError] = useState('');

  // Load products on mount
  useEffect(() => {
    const loadStoreProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (res.ok) {
          const fetchedData = await res.json();
          if (Array.isArray(fetchedData) && fetchedData.length > 0) {
            const mapped = fetchedData.map((item: any) => ({
              id: item.id || item.slug,
              name: item.name,
              category: item.category || 'General',
              price: Number(item.price) || 0,
              stock: Number(item.stock ?? 15),
              status: (item.stock ?? 15) > 10 ? 'In Stock' as const : (item.stock ?? 15) > 0 ? 'Low Stock' as const : 'Out of Stock' as const,
              image: item.image_url || item.image,
              slug: item.slug,
            }));

            const localSaved = localStorage.getItem('custom_admin_products');
            const customItems = localSaved ? JSON.parse(localSaved) : [];
            const merged = [...customItems, ...mapped];

            const unique = merged.filter((item, index, self) =>
              index === self.findIndex((t) => t.id === item.id)
            );

            setProducts(unique);
          }
        }
      } catch (err) {
        console.warn('Failed loading products from API:', err);
      }
    };

    loadStoreProducts();
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      const isAuth = getAdminSessionStatus(user?.email);
      setIsAdminAuthorized(isAuth);
      setIsCheckingAuth(false);
    });
    return () => unsubscribe();
  }, []);

  const handlePasskeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (verifyAdminPasskey(passkeyInput)) {
      setAdminSessionStatus(true);
      setIsAdminAuthorized(true);
      setPasskeyError('');
      showToast('Admin session unlocked successfully.');
    } else {
      setPasskeyError('Invalid Admin Passkey. Check your password or use default: admin123');
    }
  };

  const handleAdminLogout = () => {
    setAdminSessionStatus(false);
    setIsAdminAuthorized(false);
    setPasskeyInput('');
    showToast('Signed out from Admin session.');
  };

  const handleChangePasskeySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPasskeyInput || newPasskeyInput.trim().length < 4) {
      setPasskeyChangeError('New passkey must be at least 4 characters long.');
      return;
    }
    if (newPasskeyInput !== confirmPasskeyInput) {
      setPasskeyChangeError('Passkeys do not match. Please re-type.');
      return;
    }

    const ok = updateAdminPasskey(newPasskeyInput);
    if (ok) {
      setIsPasskeyModalOpen(false);
      setNewPasskeyInput('');
      setConfirmPasskeyInput('');
      setPasskeyChangeError('');
      showToast('🔑 Admin password changed successfully!');
    }
  };

  const showToast = (msg: string) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3500);
  };

  const handleAddProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProduct.name || !newProduct.price) {
      showToast('Please provide a product title and price');
      return;
    }

    setIsSubmitting(true);
    const numPrice = parseFloat(newProduct.price) || 99.0;
    const numStock = parseInt(newProduct.stock) || 10;
    const slug = newProduct.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

    const imageUrl = newProduct.image_url.trim() || DEFAULT_PLACEHOLDER_IMAGE;

    const addedItem: Omit<AdminProductCardProps, 'type'> = {
      id: `prod-${Date.now()}`,
      name: newProduct.name,
      category: newProduct.category,
      price: numPrice,
      stock: numStock,
      status: numStock > 10 ? 'In Stock' : numStock > 0 ? 'Low Stock' : 'Out of Stock',
      image: imageUrl,
      slug: slug,
    };

    try {
      await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newProduct.name,
          category: newProduct.category,
          price: numPrice,
          stock: numStock,
          image_url: imageUrl,
          tryon_type: newProduct.tryon_type,
        }),
      });
    } catch (err) {
      console.warn('API sync warning:', err);
    }

    const localSaved = localStorage.getItem('custom_admin_products');
    const existingCustom = localSaved ? JSON.parse(localSaved) : [];
    const updatedCustom = [addedItem, ...existingCustom];
    localStorage.setItem('custom_admin_products', JSON.stringify(updatedCustom));

    setProducts((prev) => [addedItem, ...prev]);

    setIsSubmitting(false);
    setIsAddModalOpen(false);
    showToast(`✅ Successfully added "${newProduct.name}" to store catalog!`);
    
    setIsImageManuallyEdited(false);
    setNewProduct({
      name: '',
      category: 'Electronics',
      price: '',
      stock: '15',
      image_url: '',
      tryon_type: 'none',
    });
  };

  const handleEdit = (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (prod) {
      const newPriceStr = prompt(`Edit price for "${prod.name}":`, prod.price.toString());
      if (newPriceStr) {
        const newPrice = parseFloat(newPriceStr);
        if (!isNaN(newPrice)) {
          setProducts((prev) =>
            prev.map((p) => (p.id === id ? { ...p, price: newPrice } : p))
          );
          showToast(`Updated price for "${prod.name}" to $${newPrice.toFixed(2)}`);
        }
      }
    }
  };

  const handleDelete = (id: string) => {
    const prod = products.find((p) => p.id === id);
    if (prod && confirm(`Are you sure you want to remove "${prod.name}"?`)) {
      const filtered = products.filter((p) => p.id !== id);
      setProducts(filtered);

      const localSaved = localStorage.getItem('custom_admin_products');
      if (localSaved) {
        const existing = JSON.parse(localSaved);
        const updated = existing.filter((p: any) => p.id !== id);
        localStorage.setItem('custom_admin_products', JSON.stringify(updated));
      }

      showToast(`Removed product "${prod.name}" from inventory.`);
    }
  };

  const handleStockUpdate = (id: string, newStock: number) => {
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === id) {
          const newStatus =
            newStock > 10 ? 'In Stock' : newStock > 0 ? 'Low Stock' : 'Out of Stock';
          return { ...p, stock: newStock, status: newStatus };
        }
        return p;
      })
    );
    showToast(`Updated stock level to ${newStock}`);
  };

  const toggleOrderStatus = (orderId: string) => {
    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id === orderId) {
          const nextStatus =
            ord.status === 'Pending'
              ? 'Processing'
              : ord.status === 'Processing'
              ? 'Shipped'
              : ord.status === 'Shipped'
              ? 'Delivered'
              : 'Pending';
          showToast(`Order ${ord.id} status updated to ${nextStatus}`);
          return { ...ord, status: nextStatus };
        }
        return ord;
      })
    );
  };

  const filteredProducts = products.filter((p) => {
    const matchesSearch =
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.category.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (activeTab === 'low-stock') return p.stock > 0 && p.stock <= 10;
    if (activeTab === 'out-of-stock') return p.stock === 0;
    return true;
  });

  const totalRevenue = '$24,850.00';
  const totalOrders = orders.length;
  const lowStockCount = products.filter((p) => p.stock <= 10).length;

  if (isCheckingAuth) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />
        <div className="flex flex-1 items-center justify-center p-12">
          <div className="flex items-center gap-3 text-muted-foreground font-medium">
            <RefreshCw className="h-5 w-5 animate-spin text-primary" />
            <span>Verifying Admin Authorization...</span>
          </div>
        </div>
        <Footer />
      </div>
    );
  }

  // ----------------------------------------------------
  // ADMIN ACCESS PROTECTED LOCK SCREEN
  // ----------------------------------------------------
  if (!isAdminAuthorized) {
    return (
      <div className="flex min-h-screen flex-col bg-background text-foreground">
        <Navbar />

        <main className="flex-1 flex items-center justify-center py-16 px-4">
          <div className="w-full max-w-md space-y-6 rounded-2xl border border-border bg-card p-8 shadow-xl text-center">
            
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-destructive/10 text-destructive">
              <Lock className="h-8 w-8" />
            </div>

            <div className="space-y-2">
              <h1 className="text-2xl font-black tracking-tight text-foreground">
                Admin Authorization Required
              </h1>
              <p className="text-sm text-muted-foreground leading-relaxed">
                This section is strictly restricted to store administrators. Please enter your Admin Passkey to continue.
              </p>
            </div>

            <form onSubmit={handlePasskeySubmit} className="space-y-4 text-left">
              <div>
                <label htmlFor="passkey" className="block text-xs font-bold uppercase text-muted-foreground mb-1.5">
                  Admin Security Passkey
                </label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                  <input
                    id="passkey"
                    type="password"
                    value={passkeyInput}
                    onChange={(e) => setPasskeyInput(e.target.value)}
                    placeholder="Enter Admin Password"
                    className="w-full rounded-xl border border-border bg-background pl-10 pr-4 py-3 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                    required
                  />
                </div>
              </div>

              {passkeyError && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{passkeyError}</span>
                </div>
              )}

              <button
                type="submit"
                className="w-full rounded-xl bg-primary py-3 text-sm font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors min-h-[44px]"
              >
                Unlock Admin Access
              </button>
            </form>
          </div>
        </main>

        <Footer />
      </div>
    );
  }

  // ----------------------------------------------------
  // UNLOCKED ADMIN DASHBOARD
  // ----------------------------------------------------
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1 py-10">
        <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          
          {/* Notification Toast */}
          {notification && (
            <div className="fixed bottom-6 right-6 z-50 rounded-xl bg-primary text-primary-foreground px-5 py-3.5 shadow-xl font-semibold text-sm flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-5">
              <CheckCircle className="h-5 w-5 text-emerald-300" />
              <span>{notification}</span>
            </div>
          )}

          {/* Header Banner */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-600 border border-emerald-500/20">
                  <ShieldCheck className="h-4 w-4" />
                  Authorized Admin Session
                </span>
                {currentUser && (
                  <span className="text-xs text-muted-foreground">
                    ({currentUser.email})
                  </span>
                )}
              </div>
              <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">
                Store Analytics & Admin Cards
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Real-time store metrics, low inventory alerts, and quick item management.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => setIsPasskeyModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition-colors min-h-[44px]"
                title="Change Admin Security Password"
              >
                <Key className="h-4 w-4 text-primary" />
                <span>Change Password</span>
              </button>

              <button
                type="button"
                onClick={() => setIsAddModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors min-h-[44px]"
              >
                <Plus className="h-4 w-4" />
                <span>Add Product</span>
              </button>

              <button
                type="button"
                onClick={handleAdminLogout}
                className="inline-flex items-center justify-center gap-2 rounded-lg border border-border bg-card px-3 py-2.5 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors min-h-[44px]"
                title="Lock Admin Access"
              >
                <LogOut className="h-4 w-4" />
                <span className="hidden sm:inline">Exit</span>
              </button>
            </div>
          </div>

          {/* SECTION 1: Stat Cards Grid */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight">Executive Performance Metrics</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <AdminCard
                type="stat"
                title="Total Revenue"
                value={totalRevenue}
                change="+14.2%"
                isPositive={true}
                icon="dollar"
                description="vs last month"
              />
              <AdminCard
                type="stat"
                title="Total Orders"
                value={totalOrders}
                change="+8.5%"
                isPositive={true}
                icon="orders"
                description="38 pending fulfillment"
              />
              <AdminCard
                type="stat"
                title="Active Catalog"
                value={products.length}
                icon="products"
                badgeText="Live"
                description="Across store categories"
              />
              <AdminCard
                type="stat"
                title="Low Stock Alerts"
                value={lowStockCount}
                change="-2 items"
                isPositive={false}
                icon="warning"
                description="Requires restocking"
              />
            </div>
          </section>

          {/* SECTION 2: Quick Action Cards */}
          <section className="space-y-4">
            <h2 className="text-xl font-bold tracking-tight">Quick Management Actions</h2>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <AdminCard
                type="action"
                title="Inventory Restock"
                description="Review items reaching safety stock thresholds and generate supplier purchase orders."
                actionText="Generate PO"
                icon={<RefreshCw className="h-5 w-5" />}
                onActionClick={() => showToast('Generating Supplier Purchase Order...')}
              />
              <AdminCard
                type="action"
                title="Sales & Analytics Export"
                description="Download complete CSV/Excel report of revenue, customer demographics, and order history."
                actionText="Export CSV"
                icon={<FileText className="h-5 w-5" />}
                onActionClick={() => showToast('Exporting Sales CSV Report...')}
              />
              <AdminCard
                type="action"
                title="Promotions & Discounts"
                description="Create promotional coupon codes and automated flash sale price reductions."
                actionText="Manage Coupons"
                icon={<Tag className="h-5 w-5" />}
                onActionClick={() => showToast('Opening Promotions Manager...')}
              />
            </div>
          </section>

          {/* SECTION 3: Section Switcher & Search */}
          <section className="space-y-4 pt-4">
            <div className="flex border-b border-border pb-3 justify-between items-center">
              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => setViewSection('products')}
                  className={`flex items-center gap-2 pb-2 text-base font-bold transition-colors border-b-2 ${
                    viewSection === 'products'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <PackageCheck className="h-5 w-5" />
                  <span>Product Inventory ({products.length})</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewSection('orders')}
                  className={`flex items-center gap-2 pb-2 text-base font-bold transition-colors border-b-2 ${
                    viewSection === 'orders'
                      ? 'border-primary text-primary'
                      : 'border-transparent text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <ShoppingBag className="h-5 w-5" />
                  <span>Customer Orders ({orders.length})</span>
                </button>
              </div>
            </div>

            {/* PRODUCT MANAGEMENT VIEW */}
            {viewSection === 'products' && (
              <div className="space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-lg font-bold">Catalog Stock & Pricing Cards</h3>
                    <p className="text-xs text-muted-foreground">Manage stock levels, edit product pricing, or add new items.</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="relative flex-1 sm:w-64">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                      <input
                        type="text"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        placeholder="Search catalog..."
                        className="w-full rounded-lg border border-border bg-card pl-9 pr-4 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <div className="flex items-center gap-1 rounded-lg border border-border bg-card p-1 text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setActiveTab('all')}
                        className={`rounded-md px-3 py-1.5 transition-colors ${
                          activeTab === 'all'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        All ({products.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('low-stock')}
                        className={`rounded-md px-3 py-1.5 transition-colors ${
                          activeTab === 'low-stock'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Low Stock
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('out-of-stock')}
                        className={`rounded-md px-3 py-1.5 transition-colors ${
                          activeTab === 'out-of-stock'
                            ? 'bg-primary text-primary-foreground'
                            : 'text-muted-foreground hover:text-foreground'
                        }`}
                      >
                        Out of Stock
                      </button>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((prod) => (
                      <AdminCard
                        key={prod.id}
                        type="product"
                        id={prod.id}
                        name={prod.name}
                        category={prod.category}
                        price={prod.price}
                        stock={prod.stock}
                        status={prod.status}
                        image={prod.image}
                        slug={prod.slug}
                        onEdit={handleEdit}
                        onDelete={handleDelete}
                        onToggleStock={handleStockUpdate}
                      />
                    ))
                  ) : (
                    <div className="rounded-xl border border-dashed border-border bg-card p-12 text-center">
                      <p className="text-sm font-semibold text-muted-foreground">
                        No products found matching your search criteria.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* CUSTOMER ORDERS VIEW */}
            {viewSection === 'orders' && (
              <div className="space-y-4">
                <div>
                  <h3 className="text-lg font-bold">Store Customer Orders</h3>
                  <p className="text-xs text-muted-foreground">Manage order status and customer fulfillments.</p>
                </div>

                <div className="overflow-x-auto rounded-xl border border-border bg-card shadow-xs">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-muted text-xs uppercase text-muted-foreground">
                      <tr>
                        <th className="px-4 py-3 font-bold">Order ID</th>
                        <th className="px-4 py-3 font-bold">Customer</th>
                        <th className="px-4 py-3 font-bold">Date</th>
                        <th className="px-4 py-3 font-bold">Items</th>
                        <th className="px-4 py-3 font-bold">Total</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-border">
                      {orders.map((ord) => (
                        <tr key={ord.id} className="hover:bg-muted/50 transition-colors">
                          <td className="px-4 py-3.5 font-bold font-mono text-primary">{ord.id}</td>
                          <td className="px-4 py-3.5 font-semibold text-foreground">{ord.customer}</td>
                          <td className="px-4 py-3.5 text-xs text-muted-foreground">{ord.date}</td>
                          <td className="px-4 py-3.5 text-foreground">{ord.items} items</td>
                          <td className="px-4 py-3.5 font-bold text-foreground">${ord.total.toFixed(2)}</td>
                          <td className="px-4 py-3.5">
                            <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold ${
                              ord.status === 'Delivered'
                                ? 'bg-emerald-500/10 text-emerald-600'
                                : ord.status === 'Shipped'
                                ? 'bg-blue-500/10 text-blue-600'
                                : ord.status === 'Processing'
                                ? 'bg-amber-500/10 text-amber-600'
                                : 'bg-purple-500/10 text-purple-600'
                            }`}>
                              {ord.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <button
                              type="button"
                              onClick={() => toggleOrderStatus(ord.id)}
                              className="text-xs font-bold text-primary hover:underline"
                            >
                              Advance Status
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>

        </div>
      </main>

      {/* CHANGE ADMIN PASSWORD MODAL */}
      {isPasskeyModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div className="flex items-center gap-2">
                <Key className="h-5 w-5 text-primary" />
                <h3 className="text-xl font-bold text-foreground">Change Admin Password</h3>
              </div>
              <button
                type="button"
                onClick={() => setIsPasskeyModalOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleChangePasskeySubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                  New Admin Password *
                </label>
                <input
                  type="password"
                  required
                  value={newPasskeyInput}
                  onChange={(e) => setNewPasskeyInput(e.target.value)}
                  placeholder="Enter new passkey (e.g. mysecret2026)"
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                  Confirm New Password *
                </label>
                <input
                  type="password"
                  required
                  value={confirmPasskeyInput}
                  onChange={(e) => setConfirmPasskeyInput(e.target.value)}
                  placeholder="Re-type new passkey"
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2.5 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              {passkeyChangeError && (
                <div className="flex items-center gap-2 rounded-lg bg-destructive/10 p-3 text-xs font-semibold text-destructive">
                  <AlertCircle className="h-4 w-4 flex-shrink-0" />
                  <span>{passkeyChangeError}</span>
                </div>
              )}

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsPasskeyModalOpen(false)}
                  className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors min-h-[38px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-lg bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors min-h-[38px]"
                >
                  Save New Password
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ADD NEW PRODUCT MODAL */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-4">
              <div>
                <h3 className="text-xl font-bold text-foreground">Add New Product to Store</h3>
                <p className="text-xs text-muted-foreground">Fill in details to publish a new item to catalog.</p>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleAddProductSubmit} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                  Product Title *
                </label>
                <input
                  type="text"
                  required
                  value={newProduct.name}
                  onChange={(e) => {
                    const title = e.target.value;
                    const autoImage = !isImageManuallyEdited ? getAutoImageForTitle(title) : newProduct.image_url;
                    setNewProduct({ ...newProduct, name: title, image_url: autoImage });
                  }}
                  placeholder="e.g. Polarized Titanium Sunglasses"
                  className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                    Price ($ USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    required
                    value={newProduct.price}
                    onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })}
                    placeholder="99.99"
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                    Initial Stock Count
                  </label>
                  <input
                    type="number"
                    value={newProduct.stock}
                    onChange={(e) => setNewProduct({ ...newProduct, stock: e.target.value })}
                    placeholder="15"
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                    Category
                  </label>
                  <select
                    value={newProduct.category}
                    onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })}
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="Sunglasses">Sunglasses</option>
                    <option value="Eyeglasses">Eyeglasses</option>
                    <option value="Accessories">Accessories</option>
                    <option value="Electronics">Electronics</option>
                    <option value="Bags">Bags</option>
                    <option value="Apparel">Apparel</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase text-muted-foreground mb-1">
                    AI Try-On Capability
                  </label>
                  <select
                    value={newProduct.tryon_type}
                    onChange={(e) => setNewProduct({ ...newProduct, tryon_type: e.target.value as any })}
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="face">Enabled (Eyewear Face Try-On)</option>
                    <option value="none">Disabled (Standard Item)</option>
                  </select>
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-xs font-bold uppercase text-muted-foreground">
                    Product Image URL
                  </label>
                  <span className="text-[11px] text-muted-foreground">Quick Presets:</span>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsImageManuallyEdited(true);
                      setNewProduct({
                        ...newProduct,
                        name: newProduct.name || 'Ergonomic Wireless Gaming Mouse',
                        category: 'Electronics',
                        tryon_type: 'none',
                        image_url: 'https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?w=800&auto=format&fit=crop&q=60'
                      });
                    }}
                    className="rounded bg-muted px-2 py-1 text-[11px] font-semibold hover:bg-primary/20 hover:text-primary transition-colors"
                  >
                    🖱️ Ergonomic Mouse
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsImageManuallyEdited(true);
                      setNewProduct({
                        ...newProduct,
                        name: newProduct.name || 'Sleek Minimalist White Mouse',
                        category: 'Electronics',
                        tryon_type: 'none',
                        image_url: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=800&auto=format&fit=crop&q=60'
                      });
                    }}
                    className="rounded bg-muted px-2 py-1 text-[11px] font-semibold hover:bg-primary/20 hover:text-primary transition-colors"
                  >
                    🖱️ White Mouse
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsImageManuallyEdited(true);
                      setNewProduct({
                        ...newProduct,
                        name: newProduct.name || 'Wireless Noise-Canceling Headphones',
                        category: 'Electronics',
                        tryon_type: 'none',
                        image_url: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60'
                      });
                    }}
                    className="rounded bg-muted px-2 py-1 text-[11px] font-semibold hover:bg-primary/20 hover:text-primary transition-colors"
                  >
                    🎧 Headphones
                  </button>
                </div>

                <div className="flex items-center gap-3">
                  <img
                    src={newProduct.image_url.trim() || DEFAULT_PLACEHOLDER_IMAGE}
                    alt="Preview"
                    className="h-10 w-10 flex-shrink-0 rounded-lg border border-border object-cover bg-muted"
                  />
                  <input
                    type="url"
                    value={newProduct.image_url}
                    onChange={(e) => {
                      const val = e.target.value;
                      setIsImageManuallyEdited(val.trim().length > 0);
                      setNewProduct({ ...newProduct, image_url: val });
                    }}
                    placeholder="Paste any direct image link (https://...)"
                    className="w-full rounded-lg border border-border bg-background px-3.5 py-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary text-xs font-mono"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 border-t border-border pt-4 mt-6">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="rounded-lg border border-border px-4 py-2 text-xs font-bold text-foreground hover:bg-muted transition-colors min-h-[38px]"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="rounded-lg bg-primary px-5 py-2 text-xs font-bold text-primary-foreground shadow-md hover:bg-primary-hover transition-colors min-h-[38px]"
                >
                  {isSubmitting ? 'Adding...' : 'Save & Publish Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
