'use client';

import { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import {
  ShoppingCart,
  Menu,
  X,
  Store,
  LogIn,
  LogOut,
  ChevronDown,
  Heart,
  Package,
  Search,
  Sun,
  Moon,
} from 'lucide-react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleProvider } from '@/lib/firebase';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { useTheme } from '@/contexts/ThemeContext';
import { loadCatalogProducts } from '@/lib/catalogProducts';

interface SearchResultProduct {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
}

export default function Navbar() {
  const router = useRouter();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isUserDropdownOpen, setIsUserDropdownOpen] = useState(false);
  const { itemCount, setIsCartOpen } = useCart();
  const { wishlistCount } = useWishlist();
  const { isDark, setTheme } = useTheme();

  // Live Search Autocomplete state
  const [searchQuery, setSearchQuery] = useState('');
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);
  const [allProducts, setAllProducts] = useState<SearchResultProduct[]>([]);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Fetch product list for live autocomplete search (API + local admin additions)
  useEffect(() => {
    loadCatalogProducts()
      .then((data) => {
        setAllProducts(data);
      })
      .catch((err) => console.error('Error loading search index:', err));
  }, []);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = searchQuery.trim();
    setShowSearchDropdown(false);
    setIsMenuOpen(false);
    if (trimmed) {
      router.push(`/products?search=${encodeURIComponent(trimmed)}`);
    } else {
      router.push('/products');
    }
  };

  // Derive search results dynamically without cascading effect state
  const searchResults = useMemo(() => {
    const term = searchQuery.trim().toLowerCase();
    if (!term) return [];
    return allProducts
      .filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.category?.toLowerCase().includes(term)
      )
      .slice(0, 5);
  }, [searchQuery, allProducts]);

  // Close search dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        searchContainerRef.current &&
        !searchContainerRef.current.contains(event.target as Node)
      ) {
        setShowSearchDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const signInWithGoogle = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error: unknown) {
      const authError = error as { code?: string; message?: string };
      console.error('Error signing in with Google:', error);
      if (
        authError?.code === 'auth/api-key-not-valid' ||
        authError?.message?.includes('api-key-not-valid')
      ) {
        alert(
          'Firebase Error: Invalid API key.\n\nPlease set a valid NEXT_PUBLIC_FIREBASE_API_KEY in your .env.local file from your Firebase Console.'
        );
      } else if (authError?.code === 'auth/popup-blocked') {
        const { signInWithRedirect } = await import('firebase/auth');
        await signInWithRedirect(auth, googleProvider);
      } else if (authError?.code !== 'auth/popup-closed-by-user') {
        alert(authError?.message || 'Google sign-in failed. Please try again.');
      }
    }
  };

  const handleSignOut = async () => {
    try {
      await signOut(auth);
      setIsUserDropdownOpen(false);
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  const toggleTheme = () => {
    setTheme(isDark ? 'light' : 'dark');
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border bg-background/90 backdrop-blur-xl transition-colors duration-200">
      <div className="container mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Left: Store Logo */}
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2 text-xl font-extrabold text-foreground hover:opacity-90 transition-opacity min-h-[44px]"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-indigo-600 text-white shadow-md">
              <Store className="h-5 w-5" />
            </div>
            <span className="tracking-tight">
              Store<span className="text-primary font-bold">.</span>
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-foreground/80">
            <Link href="/" className="hover:text-primary transition-colors py-2">
              Home
            </Link>
            <Link href="/products" className="hover:text-primary transition-colors py-2">
              Products
            </Link>
            <Link href="/wishlist" className="hover:text-primary transition-colors py-2">
              Wishlist
            </Link>
            <Link
              href="/profile"
              className="hover:text-primary transition-colors py-2 flex items-center gap-1.5"
            >
              <Package className="h-4 w-4 text-primary" />
              <span>Orders & Profile</span>
            </Link>
          </nav>
        </div>

        {/* Center: Live Autocomplete Search Bar */}
        <div ref={searchContainerRef} className="relative flex-1 max-w-md hidden md:block">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                const val = e.target.value;
                setSearchQuery(val);
                setShowSearchDropdown(Boolean(val.trim()));
              }}
              onFocus={() => {
                if (searchQuery.trim()) setShowSearchDropdown(true);
              }}
              placeholder="Search items (e.g. glasses, shoes)..."
              className="w-full rounded-full border border-border bg-muted/50 py-2 pl-10 pr-4 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setShowSearchDropdown(false);
                }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground text-xs"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </form>

          {/* Search Results Dropdown */}
          {showSearchDropdown && (
            <div className="absolute top-full left-0 right-0 mt-2 z-50 rounded-2xl border border-border bg-card p-2 shadow-2xl animate-in fade-in duration-150">
              <div className="px-3 py-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider">
                Matching Products ({searchResults.length})
              </div>
              {searchResults.length > 0 ? (
                <div className="divide-y divide-border/60 max-h-80 overflow-y-auto">
                  {searchResults.map((item) => (
                    <Link
                      key={item.id}
                      href={`/products?search=${encodeURIComponent(item.name)}`}
                      onClick={() => setShowSearchDropdown(false)}
                      className="flex items-center gap-3 p-2 hover:bg-muted/70 rounded-xl transition-colors"
                    >
                      <div className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-muted border border-border">
                        {item.image_url?.trim() ? (
                          <Image
                            src={item.image_url.trim()}
                            alt={item.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        ) : (
                          <Store className="h-4 w-4 text-muted-foreground" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-semibold text-foreground truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-muted-foreground">{item.category}</p>
                      </div>
                      <span className="text-xs font-bold text-primary">
                        ${Number(item.price || 0).toFixed(2)}
                      </span>
                    </Link>
                  ))}
                </div>
              ) : (
                <p className="px-3 py-3 text-xs text-muted-foreground text-center">
                  No matching products found for &ldquo;{searchQuery}&rdquo;
                </p>
              )}
              <Link
                href={`/products?search=${encodeURIComponent(searchQuery)}`}
                onClick={() => setShowSearchDropdown(false)}
                className="block text-center text-xs font-bold text-primary py-2 hover:bg-primary/10 rounded-xl mt-1 transition-colors"
              >
                View all results for &ldquo;{searchQuery}&rdquo; →
              </Link>
            </div>
          )}
        </div>

        {/* Right Action Icons: Theme Switcher, Wishlist, Cart & Profile */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Theme Switcher Button */}
          <button
            type="button"
            onClick={toggleTheme}
            className="flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full border border-border bg-muted/40 text-foreground/80 hover:bg-muted hover:text-foreground transition-all"
            aria-label="Toggle Theme"
          >
            {isDark ? (
              <Sun className="h-5 w-5 text-amber-400 animate-in spin-in-90 duration-200" />
            ) : (
              <Moon className="h-5 w-5 text-indigo-600 animate-in spin-in-90 duration-200" />
            )}
          </button>

          {/* Wishlist Link */}
          <Link
            href="/wishlist"
            className="relative flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Wishlist"
          >
            <Heart className="h-5 w-5" />
            {wishlistCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-destructive text-[10px] font-bold text-destructive-foreground shadow-sm">
                {wishlistCount}
              </span>
            )}
          </Link>

          {/* Cart Drawer Trigger */}
          <button
            type="button"
            onClick={() => setIsCartOpen(true)}
            className="relative flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full text-foreground/80 hover:bg-muted hover:text-foreground transition-colors"
            aria-label="Shopping Cart"
          >
            <ShoppingCart className="h-5 w-5" />
            {itemCount > 0 && (
              <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground shadow-sm">
                {itemCount}
              </span>
            )}
          </button>

          {/* Auth Section / Profile */}
          {!user ? (
            <button
              type="button"
              onClick={signInWithGoogle}
              className="inline-flex items-center justify-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs sm:text-sm font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-all"
            >
              <LogIn className="h-4 w-4" />
              <span className="hidden sm:inline">Sign In</span>
            </button>
          ) : (
            <div className="relative">
              <button
                type="button"
                onClick={() => setIsUserDropdownOpen(!isUserDropdownOpen)}
                className="flex items-center gap-2 rounded-full border border-border bg-muted p-1.5 pr-3 text-xs font-semibold text-foreground hover:bg-muted/80 transition-colors"
              >
                {user.photoURL ? (
                  <img
                    src={user.photoURL}
                    alt={user.displayName || 'User'}
                    className="h-7 w-7 rounded-full object-cover border border-primary/30"
                  />
                ) : (
                  <div className="flex h-7 w-7 items-center justify-center rounded-full bg-primary text-white text-xs font-bold">
                    {user.displayName?.[0] || 'U'}
                  </div>
                )}
                <span className="max-w-[100px] truncate hidden sm:inline">
                  {user.displayName || 'Profile'}
                </span>
                <ChevronDown className="h-3.5 w-3.5 text-muted-foreground" />
              </button>

              {/* Dropdown Menu */}
              {isUserDropdownOpen && (
                <>
                  <div
                    className="fixed inset-0 z-40"
                    onClick={() => setIsUserDropdownOpen(false)}
                  />
                  <div className="absolute right-0 z-50 mt-2 w-56 rounded-2xl border border-border bg-card p-2 shadow-2xl text-card-foreground">
                    <div className="border-b border-border px-3 py-2">
                      <p className="text-xs font-bold text-foreground truncate">
                        {user.displayName || 'Shopper'}
                      </p>
                      <p className="text-[11px] text-muted-foreground truncate">{user.email}</p>
                    </div>

                    <Link
                      href="/profile"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="mt-1 flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground/90 hover:bg-muted transition-colors"
                    >
                      <Package className="h-4 w-4 text-primary" />
                      <span>Orders & Tracking</span>
                    </Link>

                    <Link
                      href="/wishlist"
                      onClick={() => setIsUserDropdownOpen(false)}
                      className="flex items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-foreground/90 hover:bg-muted transition-colors"
                    >
                      <Heart className="h-4 w-4 text-destructive" />
                      <span>My Wishlist ({wishlistCount})</span>
                    </Link>

                    <button
                      type="button"
                      onClick={handleSignOut}
                      className="mt-1 flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-xs font-medium text-destructive hover:bg-destructive/10 transition-colors"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Sign out</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className="inline-flex items-center justify-center rounded-lg p-2 text-foreground/80 hover:bg-muted lg:hidden"
          >
            {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {isMenuOpen && (
        <nav className="border-t border-border bg-background lg:hidden p-4 space-y-3">
          {/* Mobile Search input */}
          <form onSubmit={handleSearchSubmit} className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search catalog..."
              className="w-full rounded-xl border border-border bg-muted p-2.5 pl-9 pr-16 text-xs text-foreground"
            />
            {searchQuery.trim() && (
              <button
                type="submit"
                className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg bg-primary px-2.5 py-1 text-[11px] font-bold text-primary-foreground"
              >
                Go
              </button>
            )}
          </form>

          <Link
            href="/"
            onClick={() => setIsMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Home
          </Link>
          <Link
            href="/products"
            onClick={() => setIsMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Products
          </Link>
          <Link
            href="/profile"
            onClick={() => setIsMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
          >
            My Profile & Orders
          </Link>
          <Link
            href="/wishlist"
            onClick={() => setIsMenuOpen(false)}
            className="block rounded-lg px-3 py-2 text-sm font-semibold text-foreground hover:bg-muted"
          >
            Wishlist ({wishlistCount})
          </Link>
        </nav>
      )}
    </header>
  );
}
