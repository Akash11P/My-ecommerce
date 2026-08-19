'use client';

import React, { createContext, useContext, useState, useEffect, useMemo, useCallback } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { auth } from '@/lib/firebase';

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
  addToCart: (productId: string, quantity?: number) => Promise<boolean>;
  updateQuantity: (itemId: string, quantity: number) => Promise<void>;
  removeFromCart: (itemId: string) => Promise<void>;
  subtotal: number;
  itemCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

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
      if (res.ok && json.success) {
        setCartItems(json.data || []);
      } else {
        console.error('Failed to fetch cart items:', json.error);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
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
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchCartItems]);

  // Helper to fetch product details if missing
  const fetchProductDetails = async (productId: string): Promise<ProductData | undefined> => {
    try {
      const res = await fetch('/api/products');
      const products: ProductData[] = await res.json();
      return products.find((p) => p.id === productId || p.slug === productId);
    } catch {
      return undefined;
    }
  };

  // Add to cart: works for BOTH signed in users (via DB API) AND guest users (via local state)
  const addToCart = async (productId: string, quantity: number = 1): Promise<boolean> => {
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
          setIsCartOpen(true);
          return true;
        } else {
          alert(json.error || 'Failed to add item to cart');
          return false;
        }
      } catch (err) {
        console.error('Error adding to cart:', err);
        return false;
      }
    } else {
      // Guest cart logic (works immediately without requiring login)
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
          } else {
            const newItem: CartItem = {
              id: `guest-${Date.now()}-${Math.random()}`,
              user_id: 'guest',
              product_id: productInfo?.id || productId,
              quantity,
              products: productInfo,
            };
            return [...prev, newItem];
          }
        });
        setIsCartOpen(true);
        return true;
      } catch (err) {
        console.error('Error adding guest item:', err);
        return false;
      }
    }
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
