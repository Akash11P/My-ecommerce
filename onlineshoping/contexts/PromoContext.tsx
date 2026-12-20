'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface PromoCode {
  code: string;
  type: 'percent' | 'fixed' | 'shipping';
  value: number; // e.g. 20 for 20%, 15 for $15, 0 for free shipping
  minSpend?: number;
  description: string;
  expiresText?: string;
}

export const AVAILABLE_PROMOS: PromoCode[] = [
  {
    code: 'WELCOME20',
    type: 'percent',
    value: 20,
    description: '20% OFF your entire order for new shoppers!',
    expiresText: 'Valid today',
  },
  {
    code: 'SAVE10',
    type: 'percent',
    value: 10,
    description: '10% OFF any order',
    expiresText: 'Never expires',
  },
  {
    code: 'FESTIVE15',
    type: 'fixed',
    value: 15,
    minSpend: 50,
    description: '$15 OFF on orders over $50',
    expiresText: 'Limited time',
  },
  {
    code: 'FREESHIP',
    type: 'shipping',
    value: 10, // waives shipping fee up to $10
    description: 'Free Standard Shipping on all items',
    expiresText: 'Active offer',
  },
];

interface PromoContextType {
  appliedPromo: PromoCode | null;
  promoError: string | null;
  applyPromo: (code: string, currentSubtotal: number) => boolean;
  removePromo: () => void;
  calculateDiscount: (subtotal: number, standardShippingFee?: number) => {
    discountAmount: number;
    shippingFee: number;
    finalTotal: number;
  };
}

const PromoContext = createContext<PromoContextType | undefined>(undefined);

export function PromoProvider({ children }: { children: React.ReactNode }) {
  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  // Restore saved promo code from localStorage if available
  useEffect(() => {
    try {
      const saved = localStorage.getItem('applied_ecom_promo');
      if (saved) {
        const found = AVAILABLE_PROMOS.find(
          (p) => p.code.toUpperCase() === saved.toUpperCase()
        );
        if (found) setAppliedPromo(found);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, []);

  const applyPromo = (code: string, currentSubtotal: number): boolean => {
    setPromoError(null);
    const cleanCode = code.trim().toUpperCase();

    if (!cleanCode) {
      setPromoError('Please enter a coupon code');
      return false;
    }

    const match = AVAILABLE_PROMOS.find((p) => p.code.toUpperCase() === cleanCode);

    if (!match) {
      setPromoError('Invalid coupon code. Try WELCOME20 or SAVE10');
      return false;
    }

    if (match.minSpend && currentSubtotal < match.minSpend) {
      setPromoError(`Code ${match.code} requires a minimum order of $${match.minSpend}`);
      return false;
    }

    setAppliedPromo(match);
    try {
      localStorage.setItem('applied_ecom_promo', match.code);
    } catch {}
    return true;
  };

  const removePromo = () => {
    setAppliedPromo(null);
    setPromoError(null);
    try {
      localStorage.removeItem('applied_ecom_promo');
    } catch {}
  };

  const calculateDiscount = (subtotal: number, standardShippingFee: number = 9.99) => {
    if (subtotal <= 0) {
      return { discountAmount: 0, shippingFee: 0, finalTotal: 0 };
    }

    let discountAmount = 0;
    let shippingFee = subtotal >= 100 ? 0 : standardShippingFee;

    if (appliedPromo) {
      if (appliedPromo.type === 'percent') {
        discountAmount = (subtotal * appliedPromo.value) / 100;
      } else if (appliedPromo.type === 'fixed') {
        discountAmount = Math.min(subtotal, appliedPromo.value);
      } else if (appliedPromo.type === 'shipping') {
        shippingFee = 0;
      }
    }

    const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);

    return {
      discountAmount,
      shippingFee,
      finalTotal,
    };
  };

  return (
    <PromoContext.Provider
      value={{
        appliedPromo,
        promoError,
        applyPromo,
        removePromo,
        calculateDiscount,
      }}
    >
      {children}
    </PromoContext.Provider>
  );
}

export function usePromo() {
  const context = useContext(PromoContext);
  if (!context) {
    throw new Error('usePromo must be used within a PromoProvider');
  }
  return context;
}
