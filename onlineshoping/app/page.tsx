import Navbar from '@/components/Navbar';
import Hero from '@/components/Hero';
import ProductCard from '@/components/ProductCard';
import Footer from '@/components/Footer';

const FEATURED_PRODUCTS = [
  {
    id: '1',
    name: 'Minimalist Leather Watch',
    price: 149.99,
    slug: 'minimalist-leather-watch',
    image:
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '2',
    name: 'Wireless Noise-Canceling Headphones',
    price: 299.0,
    slug: 'wireless-noise-canceling-headphones',
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '3',
    name: 'Ergonomic Mechanical Keyboard',
    price: 129.5,
    slug: 'ergonomic-mechanical-keyboard',
    image:
      'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '4',
    name: 'Classic Sunglasses',
    price: 85.0,
    slug: 'classic-sunglasses',
    image:
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '5',
    name: 'Smart Fitness Tracker',
    price: 99.99,
    slug: 'smart-fitness-tracker',
    image:
      'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '6',
    name: 'Premium Canvas Backpack',
    price: 110.0,
    slug: 'premium-canvas-backpack',
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '7',
    name: 'Portable Bluetooth Speaker',
    price: 79.95,
    slug: 'portable-bluetooth-speaker',
    image:
      'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=800&auto=format&fit=crop&q=60',
  },
  {
    id: '8',
    name: 'Stainless Steel Water Bottle',
    price: 34.99,
    slug: 'stainless-steel-water-bottle',
    image:
      'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=800&auto=format&fit=crop&q=60',
  },
];

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top Navbar */}
      <Navbar />

      <main className="flex-1">
        {/* Hero Section */}
        <Hero />

        {/* Featured Products Section */}
        <section id="featured" className="py-16 sm:py-20">
          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="mb-10">
              <h2 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                Featured Products
              </h2>
              <p className="mt-2 text-sm sm:text-base text-foreground/70">
                Explore our top-rated selection of items handpicked for you.
              </p>
            </div>

            {/* Responsive Product Grid (1 col mobile, up to 4 desktop) */}
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
              {FEATURED_PRODUCTS.map((product) => (
                <ProductCard
                  key={product.id}
                  image={product.image}
                  name={product.name}
                  price={product.price}
                  slug={product.slug}
                />
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* Bottom Footer */}
      <Footer />
    </div>
  );
}

