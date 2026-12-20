import Link from 'next/link';
import { ArrowRight, Glasses } from 'lucide-react';

export default function Hero() {
  return (
    <section className="relative overflow-hidden bg-background py-16 sm:py-24 lg:py-32 border-b border-border">
      {/* Background Gradient & Subtle Lighting */}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-primary/5 via-background to-background"
        aria-hidden="true"
      />

      <div className="relative container mx-auto px-4 sm:px-6 lg:px-8 text-center max-w-4xl">
        {/* Pill Tag */}
        <div className="inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary mb-6">
          <Glasses className="h-3.5 w-3.5" />
          <span>AI Virtual Try-On Eyewear</span>
        </div>

        {/* Bold Headline */}
        <h1 className="text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl lg:text-6xl leading-[1.15]">
          Find Your Perfect Glasses with Real-Time AI Try-On
        </h1>

        {/* Short Subtext */}
        <p className="mt-6 text-base sm:text-lg lg:text-xl text-foreground/70 max-w-2xl mx-auto leading-relaxed">
          Experience premium sunglasses and optical frames online. Use your webcam or photo to try frames instantly before buying.
        </p>

        {/* Call to Action Buttons */}
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 rounded-lg bg-primary px-6 py-3.5 min-h-[44px] text-sm font-semibold text-primary-foreground shadow-md hover:bg-primary-hover focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary transition-all duration-200"
          >
            <span>Explore Eyewear Catalog</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/products"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-lg border border-border bg-background px-6 py-3.5 min-h-[44px] text-sm font-semibold text-foreground hover:bg-muted transition-all duration-200"
          >
            Browse Frames
          </Link>
        </div>
      </div>
    </section>
  );
}
