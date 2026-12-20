'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import VirtualTryOnModal from '@/components/VirtualTryOnModal';
import ProductReviews from '@/components/ProductReviews';
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingCart,
  Loader2,
  PackageX,
  Check,
  Heart,
  Sparkles,
  Zap,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { useWishlist } from '@/contexts/WishlistContext';
import { isTryOnSupported, getTryOnButtonText } from '@/lib/tryOnUtils';
import { mergeCatalogProducts } from '@/lib/catalogProducts';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  tryon_type?: string | null;
  try_on_type?: string | null;
  try_on_overlay_url?: string | null;
}

export default function ProductDetailClient({ slug }: { slug: string }) {
  const router = useRouter();
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const [isBuyingNow, setIsBuyingNow] = useState(false);
  const [isTryOnModalOpen, setIsTryOnModalOpen] = useState(false);
  const { addToCart } = useCart();
  const { isInWishlist, toggleWishlist } = useWishlist();

  const isWishlisted = product ? isInWishlist(product.id || product.slug) : false;

  useEffect(() => {
    async function getProduct() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/products/${slug}`);
        if (res.ok) {
          const data: Product = await res.json();
          setProduct(data);
          return;
        }

        // Check local storage for dynamic custom products if API returns 404 or fails
        const localProducts = mergeCatalogProducts([]);
        const found = localProducts.find(
          (p) =>
            p.slug?.toLowerCase() === slug.toLowerCase() ||
            p.id?.toLowerCase() === slug.toLowerCase()
        );

        if (found) {
          setProduct(found);
          return;
        }

        setError('Product not found');
      } catch (err) {
        console.error(err);
        setError('An error occurred while loading the product.');
      } finally {
        setIsLoading(false);
      }
    }

    if (slug) {
      getProduct();
    }
  }, [slug]);

  const handleDecreaseQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
    }
  };

  const handleIncreaseQuantity = () => {
    setQuantity((prev) => prev + 1);
  };

  const handleAddToCart = async () => {
    if (!product) return;
    const success = await addToCart(product.id, quantity, true);
    if (success) {
      setAddedToCart(true);
      setTimeout(() => {
        setAddedToCart(false);
      }, 2000);
    }
  };

  const handleBuyNow = async () => {
    if (!product || isBuyingNow) return;
    setIsBuyingNow(true);
    const success = await addToCart(product.id, quantity, false);
    setIsBuyingNow(false);
    if (success) {
      router.push('/checkout');
    }
  };

  const formattedPrice = product
    ? new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
      }).format(product.price)
    : '';

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Back Link */}
        <div className="mb-6">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-medium text-foreground/70 hover:text-foreground transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Products</span>
          </Link>
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm">Loading product details...</p>
          </div>
        ) : error || !product ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-16 text-center my-8">
            <PackageX className="h-12 w-12 text-foreground/40 mb-4" />
            <h2 className="text-xl font-semibold text-foreground">
              Product Not Found
            </h2>
            <p className="mt-1 text-sm text-muted-foreground max-w-sm">
              The product you are looking for does not exist or has been
              removed.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary-hover transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          /* Product Details Layout */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 items-start">
            {/* Product Image */}
            <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-border bg-muted shadow-sm">
              {product.image_url?.trim() ? (
                <Image
                  src={product.image_url.trim()}
                  alt={product.name ? `${product.name} - detailed view photo` : 'Detailed product photo'}
                  fill
                  unoptimized
                  className="object-cover object-center"
                  priority
                />
              ) : (
                <span className="text-sm font-medium text-muted-foreground">No Image</span>
              )}
            </div>

            {/* Product Details & Actions */}
            <div className="flex flex-col space-y-6">
              <div>
                <span className="inline-block rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
                  {product.category}
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  {product.name}
                </h1>
                <p className="mt-3 text-2xl font-bold text-foreground">
                  {formattedPrice}
                </p>
              </div>

              <div className="border-t border-border pt-4">
                <h2 className="text-sm font-semibold text-foreground/90 uppercase tracking-wider mb-2">
                  Description
                </h2>
                <p className="text-base text-foreground/75 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Quantity Selector & Add to Cart */}
              <div className="border-t border-border pt-6 space-y-4">
                <label className="block text-sm font-medium text-foreground">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-border bg-background">
                    <button
                      type="button"
                      onClick={handleDecreaseQuantity}
                      disabled={quantity <= 1}
                      className="p-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground disabled:opacity-40 transition-colors focus:outline-none"
                      aria-label="Decrease quantity"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="w-10 text-center font-semibold text-sm text-foreground">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={handleIncreaseQuantity}
                      className="p-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors focus:outline-none"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Primary Action Buttons */}
                <div className="pt-2 flex flex-col gap-3">
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                    <button
                      type="button"
                      onClick={handleAddToCart}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/60 px-6 py-3.5 min-h-[48px] text-base font-semibold text-foreground shadow-sm hover:bg-muted active:scale-[0.99] transition-all duration-150"
                    >
                      {addedToCart ? (
                        <>
                          <Check className="h-5 w-5 text-emerald-600" />
                          <span>Added to Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingCart className="h-5 w-5" />
                          <span>Add to Cart</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleBuyNow}
                      disabled={isBuyingNow}
                      className="flex-1 flex items-center justify-center gap-2 rounded-xl bg-primary px-6 py-3.5 min-h-[48px] text-base font-semibold text-primary-foreground shadow-md hover:bg-primary-hover active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary disabled:opacity-60"
                    >
                      <Zap className="h-5 w-5" />
                      <span>{isBuyingNow ? 'Opening Checkout...' : 'Buy Now'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => product && toggleWishlist(product)}
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background px-4 py-3.5 min-h-[48px] text-sm font-semibold text-foreground shadow-sm hover:bg-muted transition-colors focus:outline-none"
                      aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
                    >
                      <Heart
                        className={`h-5 w-5 ${
                          isWishlisted
                            ? 'fill-destructive text-destructive'
                            : 'text-muted-foreground hover:text-destructive'
                        }`}
                      />
                      <span>
                        {isWishlisted ? 'Saved in Wishlist' : 'Add to Wishlist'}
                      </span>
                    </button>
                  </div>

                  {/* AI Virtual Try-On CTA Button */}
                  {isTryOnSupported(product) && (
                    <button
                      type="button"
                      onClick={() => setIsTryOnModalOpen(true)}
                      className="w-full flex items-center justify-center gap-2 rounded-xl border border-primary/30 bg-primary/10 px-6 py-3.5 min-h-[48px] text-base font-bold text-primary shadow-sm hover:bg-primary/20 transition-all duration-200"
                    >
                      <Sparkles className="h-5 w-5 text-primary" />
                      <span>{getTryOnButtonText(product)}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Product Ratings & Customer Reviews Section */}
            <ProductReviews
              productId={product.id || product.slug}
              productName={product.name}
            />
          </div>
        )}
      </main>

      {/* Virtual Try-On Modal */}
      {product && (
        <VirtualTryOnModal
          isOpen={isTryOnModalOpen}
          onClose={() => setIsTryOnModalOpen(false)}
          product={product}
        />
      )}

      <Footer />
    </div>
  );
}
