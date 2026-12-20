'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { loadCatalogProducts } from '@/lib/catalogProducts';

export interface ProductData {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  stock?: number;
}

export interface CartItem {
  id: string;
  user_id: string;
  product_id: string;
  quantity: number;
  created_at?: string;
  products?: ProductData;
}

interface CartContextType {
  cartItems: CartItem[];
  isLoading: boolean;
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  user: User | null;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  clearCart: () => void;
  subtotal: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'ecom_guest_cart';

const getLocalStorageCart = (): CartItem[] => {
  try {
    const stored = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (err) {
    console.error('Error reading localStorage cart:', err);
  }
  return [];
};

const saveLocalStorageCart = (items: CartItem[]) => {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items));
  } catch (err) {
    console.error('Error saving localStorage cart:', err);
  }
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isCartOpen, setIsCartOpen] = useState<boolean>(false);

  // Fetch cart items from /api/cart for signed in user
  const fetchCartItems = useCallback(async (userId: string) => {
    try {
      setIsLoading(true);
      const res = await fetch(`/api/cart?user_id=${encodeURIComponent(userId)}`);
      const json = await res.json();
      if (res.ok && json.success && Array.isArray(json.data)) {
        setCartItems(json.data);
        saveLocalStorageCart(json.data);
      } else {
        const local = getLocalStorageCart();
        setCartItems(local);
      }
    } catch (err) {
      console.warn('Error fetching cart from server, using local fallback:', err);
      const local = getLocalStorageCart();
      setCartItems(local);
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Listen to Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        fetchCartItems(currentUser.uid);
      } else {
        const local = getLocalStorageCart();
        setCartItems(local);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchCartItems]);

  // Sync cart items with localStorage whenever cart state updates
  useEffect(() => {
    if (!isLoading) {
      saveLocalStorageCart(cartItems);
    }
  }, [cartItems, isLoading]);

  // Helper to fetch product details (including localStorage admin additions)
  const fetchProductDetails = async (productId: string): Promise<ProductData | undefined> => {
    try {
      const products = await loadCatalogProducts();
      return products.find((p) => p.id === productId || p.slug === productId);
    } catch {
      return undefined;
    }
  };

  // Shared local cart addition for guest mode and localStorage-only items
  const addLocalCartItem = async (
    productId: string,
    quantity: number,
    openDrawer: boolean
  ): Promise<boolean> => {
    try {
      const productInfo = await fetchProductDetails(productId);
      setCartItems((prev) => {
        const existingIndex = prev.findIndex(
          (item) => item.product_id === productId || item.products?.id === productId
        );
        if (existingIndex > -1) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + quantity,
          };
          return updated;
        }
        const newItem: CartItem = {
          id: `guest-${Date.now()}-${Math.random()}`,
          user_id: user?.uid || 'guest',
          product_id: productInfo?.id || productId,
          quantity,
          products: productInfo,
        };
        return [...prev, newItem];
      });
      if (openDrawer) {
        setIsCartOpen(true);
      }
      return true;
    } catch (err) {
      console.error('Error adding local cart item:', err);
      return false;
    }
  };

  // Add to cart: works for BOTH signed in users (via DB API) AND guest/local items
  const addToCart = async (
    productId: string,
    quantity: number = 1,
    openDrawer: boolean = true
  ): Promise<boolean> => {
    if (user) {
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            user_id: user.uid,
            product_id: productId,
            quantity,
          }),
        });

        const json = await res.json();
        if (res.ok && json.success) {
          await fetchCartItems(user.uid);
          if (openDrawer) {
            setIsCartOpen(true);
          }
          return true;
        }
        // Fallback to local cart for localStorage-only admin items not in DB
        return addLocalCartItem(productId, quantity, openDrawer);
      } catch (err) {
        console.error('Error adding to cart, using local fallback:', err);
        return addLocalCartItem(productId, quantity, openDrawer);
      }
    }

    return addLocalCartItem(productId, quantity, openDrawer);
  };

  // Update quantity
  const updateQuantity = async (itemId: string, quantity: number) => {
    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    // Update state
    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );

    if (user && !itemId.startsWith('guest-')) {
      try {
        const res = await fetch('/api/cart', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ id: itemId, quantity }),
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          await fetchCartItems(user.uid);
        }
      } catch (err) {
        console.error('Error updating quantity:', err);
        await fetchCartItems(user.uid);
      }
    }
  };

  // Remove from cart
  const removeFromCart = async (itemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));

    if (user && !itemId.startsWith('guest-')) {
      try {
        const res = await fetch(`/api/cart?id=${encodeURIComponent(itemId)}`, {
          method: 'DELETE',
        });

        const json = await res.json();
        if (!res.ok || !json.success) {
          await fetchCartItems(user.uid);
        }
      } catch (err) {
        console.error('Error removing item:', err);
        await fetchCartItems(user.uid);
      }
    }
  };

  const clearCart = useCallback(() => {
    setCartItems([]);
    saveLocalStorageCart([]);
  }, []);

  const subtotal = useMemo(() => {
    return cartItems.reduce((acc, item) => {
      const price = item.products?.price || 0;
      return acc + price * item.quantity;
    }, 0);
  }, [cartItems]);

  const itemCount = useMemo(() => {
    return cartItems.reduce((acc, item) => acc + item.quantity, 0);
  }, [cartItems]);

  return (
    <CartContext.Provider
      value={{
        cartItems,
        isLoading,
        isCartOpen,
        setIsCartOpen,
        user,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        subtotal,
        itemCount,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
}
