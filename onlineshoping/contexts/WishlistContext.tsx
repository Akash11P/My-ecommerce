'use client';

import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

export interface WishlistProduct {
  id: string;
  name: string;
  description?: string;
  price: number;
  image_url: string;
  category?: string;
  slug: string;
}

export interface WishlistItem {
  id: string;
  user_id: string;
  product_id: string;
  created_at?: string;
  products?: WishlistProduct;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  isLoading: boolean;
  user: User | null;
  isInWishlist: (productIdOrSlug: string) => boolean;
  toggleWishlist: (product: WishlistProduct) => Promise<boolean>;
  removeFromWishlist: (productIdOrSlug: string) => Promise<void>;
  wishlistCount: number;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'ecom_guest_wishlist';

export function WishlistProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Helper to load items stored in localStorage
  const getLocalStorageWishlist = (): WishlistItem[] => {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (stored) {
        const parsedProducts: WishlistProduct[] = JSON.parse(stored);
        return parsedProducts.map((prod) => ({
          id: `local-wishlist-${prod.id || prod.slug}`,
          user_id: 'guest',
          product_id: prod.id || prod.slug,
          products: prod,
        }));
      }
    } catch (err) {
      console.error('Error reading localStorage wishlist:', err);
    }
    return [];
  };

  // Helper to save items to localStorage
  const saveLocalStorageWishlist = (items: WishlistItem[]) => {
    try {
      const productsToStore = items
        .map((item) => item.products)
        .filter((p): p is WishlistProduct => Boolean(p));
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(productsToStore));
    } catch (err) {
      console.error('Error saving localStorage wishlist:', err);
    }
  };

  // Fetch wishlist items from /api/wishlist for authenticated users
  const fetchUserWishlist = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/wishlist?user_id=${encodeURIComponent(userId)}`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data) && json.data.length > 0) {
        setWishlistItems(json.data);
        saveLocalStorageWishlist(json.data);
      } else {
        // Fallback to local storage if DB has no items or fails
        const local = getLocalStorageWishlist();
        setWishlistItems(local);
      }
    } catch (err) {
      console.error('Error fetching wishlist from server, using local:', err);
      const local = getLocalStorageWishlist();
      setWishlistItems(local);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchUserWishlist(currentUser.uid);
      } else {
        const local = getLocalStorageWishlist();
        setWishlistItems(local);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchUserWishlist]);

  // Check if a product is in wishlist
  const isInWishlist = useCallback(
    (productIdOrSlug: string): boolean => {
      if (!productIdOrSlug) return false;
      const target = String(productIdOrSlug).toLowerCase();
      return wishlistItems.some((item) => {
        const pId = String(item.product_id || '').toLowerCase();
        const pObjId = String(item.products?.id || '').toLowerCase();
        const pSlug = String(item.products?.slug || '').toLowerCase();
        return pId === target || pObjId === target || pSlug === target;
      });
    },
    [wishlistItems]
  );

  // Toggle item in wishlist
  const toggleWishlist = async (product: WishlistProduct): Promise<boolean> => {
    const pId = product.id || product.slug;
    const target = String(pId).toLowerCase();
    const currentlyInWishlist = wishlistItems.some((item) => {
      const id1 = String(item.product_id || '').toLowerCase();
      const id2 = String(item.products?.id || '').toLowerCase();
      const id3 = String(item.products?.slug || '').toLowerCase();
      return id1 === target || id2 === target || id3 === target;
    });

    let updatedItems: WishlistItem[];
    let added = false;

    if (currentlyInWishlist) {
      updatedItems = wishlistItems.filter((item) => {
        const id1 = String(item.product_id || '').toLowerCase();
        const id2 = String(item.products?.id || '').toLowerCase();
        const id3 = String(item.products?.slug || '').toLowerCase();
        return id1 !== target && id2 !== target && id3 !== target;
      });
    } else {
      const newItem: WishlistItem = {
        id: `wishlist-${Date.now()}-${Math.random()}`,
        user_id: user?.uid || 'guest',
        product_id: pId,
        products: product,
      };
      updatedItems = [newItem, ...wishlistItems];
      added = true;
    }

    // Always update React state & localStorage immediately
    setWishlistItems(updatedItems);
    saveLocalStorageWishlist(updatedItems);

    // Sync in background with backend if user is logged in
    if (user) {
      try {
        await fetch('/api/wishlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user.uid,
            product_id: pId,
          }),
        });
      } catch (err) {
        console.error('Error syncing wishlist with server:', err);
      }
    }

    return added;
  };

  // Remove from wishlist explicitly
  const removeFromWishlist = async (productIdOrSlug: string): Promise<void> => {
    const target = String(productIdOrSlug).toLowerCase();
    const updatedItems = wishlistItems.filter((item) => {
      const id1 = String(item.product_id || '').toLowerCase();
      const id2 = String(item.products?.id || '').toLowerCase();
      const id3 = String(item.products?.slug || '').toLowerCase();
      return id1 !== target && id2 !== target && id3 !== target;
    });

    setWishlistItems(updatedItems);
    saveLocalStorageWishlist(updatedItems);

    if (user) {
      try {
        await fetch(
          `/api/wishlist?user_id=${encodeURIComponent(
            user.uid
          )}&product_id=${encodeURIComponent(productIdOrSlug)}`,
          { method: 'DELETE' }
        );
      } catch (err) {
        console.error('Error deleting wishlist item from server:', err);
      }
    }
  };

  const wishlistCount = useMemo(() => wishlistItems.length, [wishlistItems]);

  return (
    <WishlistContext.Provider
      value={{
        wishlistItems,
        isLoading,
        user,
        isInWishlist,
        toggleWishlist,
        removeFromWishlist,
        wishlistCount,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
