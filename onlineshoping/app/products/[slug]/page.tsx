import type { Metadata } from 'next';
import { headers } from 'next/headers';
import ProductDetailClient from './ProductDetailClient';

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;

  try {
    const headerList = await headers();
    const host = headerList.get('host') || 'localhost:3000';
    const protocol =
      host.includes('localhost') || host.includes('127.0.0.1')
        ? 'http'
        : 'https';

    const res = await fetch(`${protocol}://${host}/api/products/${slug}`, {
      cache: 'no-store',
    });

    if (res.ok) {
      const product = await res.json();
      return {
        title: product.name,
        description: product.description,
        openGraph: {
          title: product.name,
          description: product.description,
          images: [
            {
              url: product.image_url,
              alt: product.name,
            },
          ],
        },
        twitter: {
          card: 'summary_large_image',
          title: product.name,
          description: product.description,
          images: [product.image_url],
        },
      };
    }
  } catch (error) {
    console.error('Error generating metadata for product:', error);
  }

  return {
    title: 'Product Details',
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { slug } = await params;
  return <ProductDetailClient slug={slug} />;
}
