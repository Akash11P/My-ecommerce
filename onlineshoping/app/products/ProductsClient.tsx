'use client';

import { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'next/navigation';
import Navbar from '@/components/Navbar';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';
import { CatalogProduct, loadCatalogProducts } from '@/lib/catalogProducts';
import { Search, SlidersHorizontal, Loader2, PackageX, X, ArrowUpDown } from 'lucide-react';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

const CATEGORIES = [
  'All Categories',
  'Sunglasses',
  'Eyeglasses',
  'Electronics',
  'Accessories',
  'Apparel',
  'Bags',
  'Home & Kitchen',
];

function ProductsCatalogView({
  initialSearch,
  initialCategory,
}: {
  initialSearch: string;
  initialCategory: string;
}) {
  const [products, setProducts] = useState<CatalogProduct[]>([]);
  const [searchQuery, setSearchQuery] = useState(initialSearch);
  const [selectedCategory, setSelectedCategory] = useState(initialCategory);
  const [isPriceFilterOpen, setIsPriceFilterOpen] = useState(false);
  const [customMaxPrice, setCustomMaxPrice] = useState<number | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    loadCatalogProducts()
      .then((loaded) => {
        if (isMounted) {
          setProducts(loaded);
          setError(null);
        }
      })
      .catch((err) => {
        console.error(err);
        if (isMounted) {
          setError('Failed to load products. Please try again.');
        }
      })
      .finally(() => {
        if (isMounted) {
          setIsLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, []);

  // Products matching search & category before price range filtering
  const baseFilteredProducts = useMemo(() => {
    let result = [...products];

    if (searchQuery.trim()) {
      const term = searchQuery.trim().toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(term) ||
          p.description?.toLowerCase().includes(term) ||
          p.category.toLowerCase().includes(term)
      );
    }

    if (selectedCategory && selectedCategory !== 'All Categories') {
      result = result.filter(
        (p) => p.category.toLowerCase() === selectedCategory.toLowerCase()
      );
    }

    return result;
  }, [products, searchQuery, selectedCategory]);

  // Dynamic price bounds for the active category/search selection
  const priceBounds = useMemo(() => {
    if (baseFilteredProducts.length === 0) {
      return { min: 10, max: 1000 };
    }
    const prices = baseFilteredProducts.map((p) => Number(p.price) || 0);
    const lowest = Math.min(...prices);
    const highest = Math.max(...prices);
    const min = Math.max(0, Math.floor(lowest / 5) * 5);
    const max = Math.max(min + 10, Math.ceil(highest / 5) * 5);
    return { min, max };
  }, [baseFilteredProducts]);

  const showPriceSlider = selectedCategory !== '' || isPriceFilterOpen;
  const sliderValue =
    customMaxPrice !== null
      ? Math.min(Math.max(customMaxPrice, priceBounds.min), priceBounds.max)
      : priceBounds.max;

  // Derived filtered & sorted product list
  const filteredProducts = useMemo(() => {
    let result = [...baseFilteredProducts];

    if (customMaxPrice !== null) {
      result = result.filter((p) => p.price <= customMaxPrice);
    }

    if (sortBy === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'name') {
      result.sort((a, b) => a.name.localeCompare(b.name));
    }

    return result;
  }, [baseFilteredProducts, customMaxPrice, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedCategory !== '' ||
    customMaxPrice !== null ||
    sortBy !== 'featured';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedCategory('');
    setIsPriceFilterOpen(false);
    setCustomMaxPrice(null);
    setSortBy('featured');
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="container mx-auto flex-1 max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
              Catalog & Products
            </h1>
            <p className="mt-2 text-sm sm:text-base text-muted-foreground">
              Discover high quality products, try them on virtually, or filter by your budget.
            </p>
          </div>
          <span className="text-xs font-bold text-muted-foreground bg-muted px-3 py-1.5 rounded-full w-fit">
            Showing {filteredProducts.length} of {products.length} Products
          </span>
        </div>

        {/* Category Pills Bar */}
        <div className="mb-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          {CATEGORIES.map((cat) => {
            const isSelected =
              (cat === 'All Categories' && !selectedCategory) ||
              selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat === 'All Categories' ? '' : cat);
                  setCustomMaxPrice(null);
                  if (cat === 'All Categories') {
                    setIsPriceFilterOpen(false);
                  }
                }}
                className={`whitespace-nowrap rounded-full px-4 py-2 text-xs font-semibold transition-all ${
                  isSelected
                    ? 'bg-primary text-primary-foreground shadow-md'
                    : 'border border-border bg-card text-foreground/80 hover:border-primary/50'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Multi-attribute Filter Controls Bar */}
        <div className="mb-8 rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-xs space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-center">
            {/* Search Input */}
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search catalog..."
                className="w-full rounded-xl border border-border bg-muted/50 py-2 pl-9 pr-3 text-xs sm:text-sm text-foreground focus:border-primary focus:outline-none"
              />
            </div>

            {/* Price Range Slider: shown after selecting a category (e.g. Sunglasses) or clicking Max Price */}
            {showPriceSlider ? (
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-muted-foreground">
                    Max Price ({priceBounds.min === priceBounds.max ? `$${priceBounds.max}` : `$${priceBounds.min}–$${priceBounds.max}`}):
                  </span>
                  <span className="text-primary font-bold">
                    {customMaxPrice === null ? 'All' : `$${customMaxPrice}`}
                  </span>
                </div>
                <input
                  type="range"
                  min={priceBounds.min}
                  max={priceBounds.max}
                  step="5"
                  value={sliderValue}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setCustomMaxPrice(val >= priceBounds.max ? null : val);
                  }}
                  className="w-full accent-primary cursor-pointer"
                />
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setIsPriceFilterOpen(true)}
                className="flex items-center justify-center gap-2 rounded-xl border border-border bg-muted/50 px-4 py-2 text-xs sm:text-sm font-semibold text-foreground hover:border-primary/50 hover:bg-muted transition-all"
              >
                <SlidersHorizontal className="h-4 w-4 text-primary" />
                <span>Filter by Max Price</span>
              </button>
            )}

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2">
              <ArrowUpDown className="h-4 w-4 text-muted-foreground shrink-0" />
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="w-full rounded-xl border border-border bg-muted/50 p-2 text-xs sm:text-sm text-foreground focus:border-primary focus:outline-none"
              >
                <option value="featured">Featured Order</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name">Product Name (A-Z)</option>
              </select>
            </div>

            {/* Reset / Clear Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="flex items-center justify-center gap-1.5 rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-2 text-xs font-bold text-destructive hover:bg-destructive hover:text-white transition-all"
              >
                <X className="h-4 w-4" />
                <span>Reset All Filters</span>
              </button>
            )}
          </div>
        </div>

        {/* Product Grid / Loading / Empty States */}
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-primary mb-3" />
            <p className="text-sm">Loading catalog items...</p>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-destructive/20 bg-destructive/10 p-6 text-center text-destructive">
            <p>{error}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border py-16 text-center">
            <PackageX className="h-12 w-12 text-muted-foreground/40 mb-4" />
            <h3 className="text-lg font-bold text-foreground">No products found</h3>
            <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-sm">
              We couldn&apos;t find any products matching your filter criteria. Try resetting filters or searching another keyword.
            </p>
            <button
              type="button"
              onClick={clearFilters}
              className="mt-4 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-primary-foreground"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                id={product.id}
                image={product.image_url}
                name={product.name}
                price={product.price}
                slug={product.slug}
                category={product.category}
                description={product.description}
                tryon_type={product.tryon_type}
                try_on_type={product.try_on_type}
              />
            ))}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}

export default function ProductsClient() {
  const searchParams = useSearchParams();
  const urlSearch = searchParams.get('search') || '';
  const urlCategory = searchParams.get('category') || '';

  return (
    <ProductsCatalogView
      key={`${urlSearch}|${urlCategory}`}
      initialSearch={urlSearch}
      initialCategory={urlCategory}
    />
  );
}
