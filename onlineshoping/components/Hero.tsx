import Link from 'next/link';
import { ArrowRight, ShoppingBag } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-24 lg:py-32 border-b border-slate-200 dark:border-slate-800">
      {/* Background Gradient & Subtle Lighting */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-blue-500/5 via-background to-background"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 transform blur-3xl opacity-30 dark:opacity-20"
        aria-hidden="true"
      >
        <div
          className="h-[300px] w-[600px] bg-gradient-to-tr from-blue-600 to-indigo-500"
          style={{
            clipPath:
              'polygon(74.1% 44.1%, 100% 61.6%, 97.5% 26.9%, 85.5% 0.1%, 80.7% 2%, 72.5% 32.5%, 60.2% 62.4%, 52.4% 68.1%, 47.5% 58.3%, 45.2% 34.5%, 27.5% 76.7%, 0.1% 64.9%, 17.9% 100%, 27.6% 76.8%, 76.1% 97.7%, 74.1% 44.1%)',
          }}
        />
      </div>

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
        {/* Pill Tag */}
        <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 dark:border-blue-900/50 bg-blue-50/50 dark:bg-blue-950/30 px-3.5 py-1 text-xs font-semibold text-blue-600 dark:text-blue-400 mb-6">
          <ShoppingBag className="h-3.5 w-3.5" />
          <span>New Season Arrivals</span>
        </div>

        {/* Bold Headline */}
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.15]">
          Discover Premium Products for Every Aspect of Your Life
        </h1>

        {/* Short Subtext */}
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
          Explore curated collections crafted with quality, design, and comfort in mind. Enjoy fast delivery and top tier support.
        </p>

        {/* Call to Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white shadow-md hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 transition-all duration-200"
          >
            <span>Shop Now</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-slate-200 dark:border-slate-800 bg-background px-6 py-3.5 text-sm font-semibold text-foreground hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200"
          >
            Browse Categories
          </Link>
        </div>
      </div>
    </section>
  );
}

