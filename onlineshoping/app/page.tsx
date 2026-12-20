import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import FeaturedProductsGrid from '@/components/FeaturedProductsGrid';
import Footer from '@/components/Footer';
import { CatalogProduct } from '@/lib/catalogProducts';

const FEATURED_PRODUCTS: CatalogProduct[] = [
  {
    id: 'classic-black-wayfarer',
    name: 'Classic Black Wayfarer Sunglasses',
    description: 'Iconic black wayfarer frames featuring UV400 polarized dark lenses and durable acetate craftsmanship.',
    price: 89.0,
    slug: 'classic-black-wayfarer',
    category: 'Sunglasses',
    image_url:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'face',
  },
  {
    id: 'designer-gold-round-sunglasses',
    name: 'Designer Gold Round Sunglasses',
    description: 'Retro-inspired round frame sunglasses featuring 18K gold-plated titanium rims and dark polarized lenses.',
    price: 135.0,
    slug: 'designer-gold-round-sunglasses',
    category: 'Sunglasses',
    image_url:
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'face',
  },
  {
    id: 'minimalist-leather-watch',
    name: 'Minimalist Leather Watch',
    description: 'A timeless analog timepiece featuring a genuine leather strap and scratch-resistant sapphire crystal glass.',
    price: 149.99,
    slug: 'minimalist-leather-watch',
    category: 'Accessories',
    image_url:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'none',
  },
  {
    id: 'wireless-noise-canceling-headphones',
    name: 'Wireless Noise-Canceling Headphones',
    description: 'Immersive audio experience with active noise cancellation, 30-hour battery life, and ultra-soft memory foam earcups.',
    price: 299.0,
    slug: 'wireless-noise-canceling-headphones',
    category: 'Electronics',
    image_url:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'none',
  },
  {
    id: 'aviator-gold-polarized',
    name: 'Aviator Gold Polarized Sunglasses',
    description: 'Classic teardrop aviators with double bridge gold frame design and anti-glare scratch resistant lenses.',
    price: 125.0,
    slug: 'aviator-gold-polarized',
    category: 'Sunglasses',
    image_url:
      'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'face',
  },
  {
    id: 'ergonomic-mechanical-keyboard',
    name: 'Ergonomic Mechanical Keyboard',
    description: 'Custom tactile switches, customizable RGB backlighting, and an anodized aluminum frame for high-performance typing.',
    price: 129.5,
    slug: 'ergonomic-mechanical-keyboard',
    category: 'Electronics',
    image_url:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'none',
  },
  {
    id: 'modern-acetate-cat-eye',
    name: 'Modern Acetate Cat-Eye Frames',
    description: 'Elegant cat-eye silhouette designed for modern style, featuring blue-light filtering clear prescription lenses.',
    price: 95.0,
    slug: 'modern-acetate-cat-eye',
    category: 'Eyeglasses',
    image_url:
      'https://images.unsplash.com/photo-1591076482161-42ce6da69f67?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'face',
  },
  {
    id: 'premium-canvas-backpack',
    name: 'Premium Canvas Backpack',
    description: 'Water-resistant heavy-duty canvas backpack with padded 15-inch laptop compartment and leather accents.',
    price: 110.0,
    slug: 'premium-canvas-backpack',
    category: 'Bags',
    image_url:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
    tryon_type: 'none',
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Navbar />

      <main className="flex-1">
        {/* Hero Banner Component */}
        <Hero />

        {/* Featured Products Section */}
        <section className="container mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end mb-10">
            <div>
              <h2 className="text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                Featured Collection
              </h2>
              <p className="mt-2 text-base text-muted-foreground">
                Explore our full store catalog — featuring AI Try-On exclusively for Sunglasses & Eyewear.
              </p>
            </div>
          </div>

          {/* Product Grid */}
          <FeaturedProductsGrid initialProducts={FEATURED_PRODUCTS} />
        </section>
      </main>

      <Footer />
    </div>
  );
}
