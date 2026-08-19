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
        setCartItems([]);
      }
    } catch (err) {
      console.error('Error fetching cart:', err);
      setCartItems([]);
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
        setCartItems([]);
        setIsLoading(false);
      }
    });

    return () => unsubscribe();
  }, [fetchCartItems]);

  // Add to cart: calls POST /api/cart
  const addToCart = async (productId: string, quantity: number = 1): Promise<boolean> => {
    if (!user) {
      alert('Please sign in to add items to your cart.');
      return false;
    }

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
      alert('An error occurred while adding to cart');
      return false;
    }
  };

  // Update quantity: calls PATCH /api/cart
  const updateQuantity = async (itemId: string, quantity: number) => {
    if (!user) return;

    if (quantity <= 0) {
      await removeFromCart(itemId);
      return;
    }

    // Optimistic UI update
    setCartItems((prev) =>
      prev.map((item) => (item.id === itemId ? { ...item, quantity } : item))
    );

    try {
      const res = await fetch('/api/cart', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: itemId, quantity }),
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        console.error('Error updating quantity:', json.error);
        await fetchCartItems(user.uid);
      }
    } catch (err) {
      console.error('Error updating quantity:', err);
      await fetchCartItems(user.uid);
    }
  };

  // Remove from cart: calls DELETE /api/cart
  const removeFromCart = async (itemId: string) => {
    if (!user) return;

    // Optimistic UI update
    setCartItems((prev) => prev.filter((item) => item.id !== itemId));

    try {
      const res = await fetch(`/api/cart?id=${encodeURIComponent(itemId)}`, {
        method: 'DELETE',
      });

      const json = await res.json();
      if (!res.ok || !json.success) {
        console.error('Error removing item from cart:', json.error);
        await fetchCartItems(user.uid);
      }
    } catch (err) {
      console.error('Error removing item:', err);
      await fetchCartItems(user.uid);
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
