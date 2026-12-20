import { Suspense } from 'react';
import type { Metadata } from 'next';
import ProductsClient from './ProductsClient';

export const metadata: Metadata = {
  title: 'Shop All Products',
  description:
    'Browse our full catalog of premium products, accessories, and gear.',
  openGraph: {
    title: 'Shop All Products | Store',
    description:
      'Browse our full catalog of premium products, accessories, and gear.',
  },
};

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsClient />
    </Suspense>
  );
}
