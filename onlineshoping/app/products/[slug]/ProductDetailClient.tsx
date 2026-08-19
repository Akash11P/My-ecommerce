'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import {
  ArrowLeft,
  Plus,
  Minus,
  ShoppingCart,
  Loader2,
  PackageX,
  Check,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
}

export default function ProductDetailClient({ slug }: { slug: string }) {
  const [product, setProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [addedToCart, setAddedToCart] = useState(false);
  const { addToCart } = useCart();

  useEffect(() => {
    async function getProduct() {
      try {
        setIsLoading(true);
        setError(null);
        const res = await fetch(`/api/products/${slug}`);
        if (res.status === 404) {
          setError('Product not found');
          return;
        }
        if (!res.ok) {
          throw new Error('Failed to fetch product');
        }
        const data: Product = await res.json();
        setProduct(data);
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
    const success = await addToCart(product.id, quantity);
    if (success) {
      setAddedToCart(true);
      setTimeout(() => {
        setAddedToCart(false);
      }, 2000);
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
          <div className="flex flex-col items-center justify-center py-24 text-foreground/60">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
            <p className="text-sm">Loading product details...</p>
          </div>
        ) : error || !product ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800 my-8">
            <PackageX className="h-12 w-12 text-foreground/40 mb-4" />
            <h2 className="text-xl font-semibold text-foreground">
              Product Not Found
            </h2>
            <p className="mt-1 text-sm text-foreground/60 max-w-sm">
              The product you are looking for does not exist or has been
              removed.
            </p>
            <Link
              href="/products"
              className="mt-6 inline-flex items-center justify-center rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 transition-colors"
            >
              Browse All Products
            </Link>
          </div>
        ) : (
          /* Product Details Layout */
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-2 lg:gap-12 items-start">
            {/* Product Image */}
            <div className="relative aspect-square w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-900 shadow-sm">
              <Image
                src={product.image_url}
                alt={product.name}
                fill
                unoptimized
                className="object-cover object-center"
                priority
              />
            </div>

            {/* Product Details & Actions */}
            <div className="flex flex-col space-y-6">
              <div>
                <span className="inline-block rounded-full bg-blue-100 dark:bg-blue-950/60 px-3 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-3">
                  {product.category}
                </span>
                <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                  {product.name}
                </h1>
                <p className="mt-3 text-2xl font-bold text-foreground">
                  {formattedPrice}
                </p>
              </div>

              <div className="border-t border-slate-200 dark:border-slate-800 pt-4">
                <h2 className="text-sm font-semibold text-foreground/90 uppercase tracking-wider mb-2">
                  Description
                </h2>
                <p className="text-base text-foreground/75 leading-relaxed">
                  {product.description}
                </p>
              </div>

              {/* Quantity Selector & Add to Cart */}
              <div className="border-t border-slate-200 dark:border-slate-800 pt-6 space-y-4">
                <label className="block text-sm font-medium text-foreground">
                  Quantity
                </label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center rounded-lg border border-slate-200 bg-background dark:border-slate-800">
                    <button
                      type="button"
                      onClick={handleDecreaseQuantity}
                      disabled={quantity <= 1}
                      className="p-2.5 text-foreground/70 hover:text-foreground disabled:opacity-40 transition-colors focus:outline-none"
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
                      className="p-2.5 text-foreground/70 hover:text-foreground transition-colors focus:outline-none"
                      aria-label="Increase quantity"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-base font-semibold text-white shadow-md hover:bg-blue-700 active:scale-[0.99] transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
                  >
                    {addedToCart ? (
                      <>
                        <Check className="h-5 w-5" />
                        <span>Added to Cart</span>
                      </>
                    ) : (
                      <>
                        <ShoppingCart className="h-5 w-5" />
                        <span>Add to Cart</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
