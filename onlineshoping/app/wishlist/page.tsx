'use client';

import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Heart, ShoppingCart, Trash2, ArrowRight, Loader2 } from 'lucide-react';
import { useWishlist } from '@/contexts/WishlistContext';
import { useCart } from '@/contexts/CartContext';

export default function WishlistPage() {
  const { wishlistItems, isLoading, removeFromWishlist } = useWishlist();
  const { addToCart } = useCart();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8 flex items-center justify-between border-b border-border pb-5">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              My Wishlist
            </h1>
            <p className="mt-1 text-sm text-muted-foreground sm:text-base">
              Save your favorite items for later or add them to your cart.
            </p>
          </div>
          {wishlistItems.length > 0 && (
            <span className="rounded-full bg-destructive/10 px-3.5 py-1 text-xs font-bold text-destructive sm:text-sm">
              {wishlistItems.length} {wishlistItems.length === 1 ? 'item' : 'items'}
            </span>
          )}
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm">Loading your wishlist...</p>
          </div>
        ) : wishlistItems.length === 0 ? (
          /* Empty State */
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-20 text-center my-4">
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive mb-4">
              <Heart className="h-8 w-8" />
            </div>
            <h2 className="text-xl font-bold text-foreground sm:text-2xl">
              Your Wishlist is Empty
            </h2>
            <p className="mt-2 text-sm text-muted-foreground max-w-md">
              You haven't added any products to your wishlist yet. Explore our store to find items you love!
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-95 transition-all"
            >
              <span>Explore Products</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        ) : (
          /* Wishlist Product Grid */
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {wishlistItems.map((item) => {
              const product = item.products;
              if (!product) return null;

              const productId = product.id || product.slug;
              const formattedPrice = new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
              }).format(product.price);

              return (
                <div
                  key={item.id || productId}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card text-card-foreground shadow-sm transition-all duration-300 hover:shadow-md"
                >
                  {/* Product Image & Remove Overlay */}
                  <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden bg-muted">
                    {product.image_url?.trim() ? (
                      <Image
                        src={product.image_url.trim()}
                        alt={product.name ? `${product.name} product photo` : 'Wishlist product photo'}
                        fill
                        unoptimized
                        className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
                      />
                    ) : (
                      <span className="text-xs font-medium text-muted-foreground">No Image</span>
                    )}

                    {/* Quick Remove Button */}
                    <button
                      type="button"
                      onClick={() => removeFromWishlist(productId)}
                      aria-label={`Remove ${product.name} from wishlist`}
                      className="absolute top-3 right-3 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-background/90 backdrop-blur-sm text-foreground shadow-md hover:bg-destructive/10 hover:text-destructive transition-all duration-200 focus:outline-none"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Product Info */}
                  <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
                    <div className="space-y-1.5">
                      {product.category && (
                        <span className="text-xs font-semibold text-primary uppercase tracking-wider">
                          {product.category}
                        </span>
                      )}
                      <Link href={`/products/${product.slug}`}>
                        <h3 className="text-lg font-semibold text-foreground tracking-tight line-clamp-1 hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                      </Link>
                      <p className="text-base font-bold text-foreground/90">
                        {formattedPrice}
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="mt-4 flex items-center gap-2 pt-2">
                      <button
                        type="button"
                        onClick={() => addToCart(productId)}
                        className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-primary px-3.5 py-2.5 text-xs font-semibold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors sm:text-sm"
                      >
                        <ShoppingCart className="h-4 w-4" />
                        <span>Add to Cart</span>
                      </button>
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
