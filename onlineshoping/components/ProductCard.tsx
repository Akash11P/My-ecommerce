import Image from 'next/image';
import Link from 'next/link';

export interface ProductCardProps {
  image: string;
  name: string;
  price: number | string;
  slug: string;
}

export default function ProductCard({
  image,
  name,
  price,
  slug,
}: ProductCardProps) {
  const formattedPrice =
    typeof price === 'number'
      ? new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
        }).format(price)
      : price;

  return (
    <div className="group flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-background shadow-sm transition-all duration-300 hover:shadow-md dark:border-slate-800">
      {/* Product Image */}
      <div className="relative aspect-square w-full overflow-hidden bg-slate-100 dark:bg-slate-900">
        <Image
          src={image}
          alt={name}
          fill
          unoptimized
          className="object-cover object-center transition-transform duration-300 group-hover:scale-105"
        />
      </div>

      {/* Product Details */}
      <div className="flex flex-1 flex-col justify-between p-4 sm:p-5">
        <div className="space-y-1.5">
          <h3 className="text-lg font-semibold text-foreground tracking-tight line-clamp-1 group-hover:text-blue-600 transition-colors">
            {name}
          </h3>
          <p className="text-base font-bold text-foreground/90">
            {formattedPrice}
          </p>
        </div>

        {/* View Product CTA Button */}
        <div className="mt-4 pt-2">
          <Link
            href={`/products/${slug}`}
            className="inline-flex w-full items-center justify-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-colors duration-200"
          >
            View Product
          </Link>
        </div>
      </div>
    </div>
  );
}

