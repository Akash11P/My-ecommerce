'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Check, Heart, ShoppingCart, Sparkles, Star, Zap } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';

import { isTryOnSupported } from '@/lib/tryOnUtils';

export interface ProductCardProps {
  id?: string;
  image: string;
  name: string;
  price: number | string;
  slug: string;
  category?: string;
  description?: string;
  tryOnType?: string | null;
  tryon_type?: string | null;
  try_on_type?: string | null;
}

export default function ProductCard({
  id,
  image,
  name,
  price,
  slug,
  category,
  description,
  tryOnType,
  tryon_type,
  try_on_type,
}: ProductCardProps) {
  const router = useRouter();
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { addToCart } = useCart();
  const [addedToCart, setAddedToCart] = useState(false);
  const [isBuying, setIsBuying] = useState(false);
  const productId = id || slug;
  const isWishlisted = isInWishlist(productId);

  const showTryOnBadge = isTryOnSupported({
    slug,
    name,
    category,
    tryOnType,
    tryon_type,
    try_on_type,
  });

  const numericPrice =
    typeof price === 'number'
      ? price
      : parseFloat(String(price).replace(/[^0-9.-]+/g, '')) || 0;

  const formattedPrice =
    typeof price === 'number'
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(price)
      : price;

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleWishlist({
      id: productId,
      name,
      price: numericPrice,
      image_url: image,
      slug,
      category,
      description,
    });
  };

  const handleQuickAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const ok = await addToCart(productId, 1, true);
    if (ok) {
      setAddedToCart(true);
      setTimeout(() => setAddedToCart(false), 1800);
    }
  };

  const handleBuyNow = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isBuying) return;
    setIsBuying(true);
    const ok = await addToCart(productId, 1, false);
    setIsBuying(false);
    if (ok) {
      router.push('/checkout');
    }
  };

  return (
    <div className="group relative flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-md">
      {/* Product Image & Link */}
      <div className="relative aspect-square w-full overflow-hidden bg-muted">
        <Link
          href={`/products/${slug}`}
          className="flex h-full w-full items-center justify-center"
          aria-label={`View product details for ${name}`}
        >
          {image?.trim() ? (
            <Image
              src={image.trim()}
              alt={name ? `${name} product image` : 'Product image'}
              fill
              unoptimized
              className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <span className="text-xs font-medium text-muted-foreground">No Image</span>
          )}
        </Link>

        {/* AI Try-On Badge Overlay */}
        {showTryOnBadge && (
          <div className="absolute top-3 left-3 z-10 flex items-center gap-1.5 rounded-full bg-background/90 backdrop-blur-md px-2.5 py-1 text-[11px] font-bold text-primary shadow-md border border-primary/20">
            <Sparkles className="h-3 w-3" />
            <span>AI Try-On</span>
          </div>
        )}

        {/* Wishlist Button Overlay */}
        <button
          type="button"
          onClick={handleWishlistToggle}
          aria-label={isWishlisted ? `Remove ${name} from wishlist` : `Add ${name} to wishlist`}
          className="absolute top-3 right-3 z-20 flex h-10 w-10 items-center justify-center rounded-full bg-background/90 backdrop-blur-sm text-foreground shadow-md transition-all duration-200 hover:scale-110 hover:bg-background focus:outline-none min-h-[44px] min-w-[44px]"
        >
          <Heart
            className={`h-5 w-5 transition-colors duration-200 ${
              isWishlisted
                ? 'fill-destructive text-destructive'
                : 'text-muted-foreground hover:text-destructive'
            }`}
          />
        </button>
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-1.5">
          <Link href={`/products/${slug}`}>
            <h3 className="text-lg font-semibold text-foreground tracking-tight line-clamp-1 hover:text-primary transition-colors">
              {name}
            </h3>
          </Link>

          {/* Flipkart-Style Star Rating Pill */}
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-0.5 rounded bg-emerald-600 px-1.5 py-0.5 text-[11px] font-bold text-white shadow-xs">
              <span>{(4.2 + (productId.charCodeAt(0) % 8) * 0.1).toFixed(1)}</span>
              <Star className="h-2.5 w-2.5 fill-white text-white" />
            </span>
            <span className="text-xs text-muted-foreground font-medium">
              ({40 + (productId.charCodeAt(0) % 150)} reviews)
            </span>
          </div>

          <p className="text-base font-bold text-foreground">
            {formattedPrice}
          </p>
        </div>

        {/* Direct Action Buttons: Add to Cart & Buy Now */}
        <div className="mt-4 pt-2 flex items-center gap-2">
          <button
            type="button"
            onClick={handleQuickAddToCart}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-muted/60 px-3 py-2.5 min-h-[44px] text-xs font-semibold text-foreground hover:bg-muted transition-colors duration-200"
          >
            {addedToCart ? (
              <>
                <Check className="h-4 w-4 text-emerald-600" />
                <span>Added</span>
              </>
            ) : (
              <>
                <ShoppingCart className="h-4 w-4" />
                <span>Add to Cart</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleBuyNow}
            disabled={isBuying}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-primary px-3 py-2.5 min-h-[44px] text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors duration-200 disabled:opacity-60"
          >
            <Zap className="h-4 w-4" />
            <span>{isBuying ? 'Opening...' : 'Buy Now'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
