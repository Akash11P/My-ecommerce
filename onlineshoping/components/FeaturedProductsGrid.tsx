'use client';

import { useEffect, useState } from 'react';
import ProductCard from '@/components/ProductCard';
import { CatalogProduct, loadCatalogProducts, mergeCatalogProducts } from '@/lib/catalogProducts';

interface FeaturedProductsGridProps {
  initialProducts: CatalogProduct[];
}

/**
 * Renders the home page product grid with SSR fallback products,
 * then hydrates with live /api/products and admin-added items.
 */
export default function FeaturedProductsGrid({ initialProducts }: FeaturedProductsGridProps) {
  const [products, setProducts] = useState<CatalogProduct[]>(initialProducts);

  useEffect(() => {
    let isMounted = true;

    loadCatalogProducts()
      .then((loaded) => {
        if (isMounted && loaded.length > 0) {
          setProducts(loaded);
        }
      })
      .catch((err) => {
        console.warn('Failed loading live home catalog:', err);
        if (isMounted) {
          setProducts(mergeCatalogProducts(initialProducts));
        }
      });

    return () => {
      isMounted = false;
    };
  }, [initialProducts]);

  return (
    <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
      {products.map((product) => (
        <ProductCard
          key={product.slug || product.id}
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
  );
}
