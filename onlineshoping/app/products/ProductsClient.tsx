'use client';

import { useState, useEffect, useCallback } from 'react';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { Search, SlidersHorizontal, Loader2, PackageX } from 'lucide-react';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
}

const CATEGORIES = [
  'All Categories',
  'Accessories',
  'Electronics',
  'Bags',
  'Home & Kitchen',
];

export default function ProductsClient() {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchProducts = useCallback(
    async (search: string, category: string) => {
      try {
        setIsLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (search.trim()) params.set('search', search.trim());
        if (category && category !== 'All Categories') {
          params.set('category', category);
        }

        const queryString = params.toString();
        const url = `/api/products${queryString ? `?${queryString}` : ''}`;

        const res = await fetch(url);
        if (!res.ok) {
          throw new Error('Failed to fetch products');
        }

        const data: Product[] = await res.json();
        setProducts(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load products. Please try again.');
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchProducts(searchQuery, selectedCategory);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery, selectedCategory, fetchProducts]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
            Explore All Products
          </h1>
          <p className="mt-2 text-sm sm:text-base text-foreground/70">
            Browse our full catalog of premium products, accessories, and gear.
          </p>
        </div>

        {/* Search & Filter Bar */}
        <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          {/* Search Input */}
          <div className="relative flex-1 max-w-md">
            <div className="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3.5 text-foreground/50">
              <Search className="h-4 w-4" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products by name or description..."
              className="w-full rounded-lg border border-slate-200 bg-background py-2.5 pl-10 pr-4 text-sm text-foreground placeholder:text-foreground/50 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800"
            />
          </div>

          {/* Category Dropdown Filter */}
          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-foreground/60 hidden sm:block" />
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full sm:w-auto rounded-lg border border-slate-200 bg-background py-2.5 px-4 text-sm text-foreground focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600 dark:border-slate-800"
            >
              {CATEGORIES.map((cat) => (
                <option key={cat} value={cat === 'All Categories' ? '' : cat}>
                  {cat}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Product Grid / Loading / Empty States */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-foreground/60">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600 mb-3" />
            <p className="text-sm">Loading products...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center text-red-700 dark:border-red-900/50 dark:bg-red-950/20 dark:text-red-400">
            <p>{error}</p>
          </div>
        ) : products.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 py-16 text-center dark:border-slate-800">
            <PackageX className="h-12 w-12 text-foreground/40 mb-4" />
            <h3 className="text-lg font-semibold text-foreground">
              No products found
            </h3>
            <p className="mt-1 text-sm text-foreground/60 max-w-sm">
              We couldn't find any products matching your search criteria. Try
              adjusting your search query or category filter.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard
                key={product.id}
                image={product.image_url}
                name={product.name}
                price={product.price}
                slug={product.slug}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
