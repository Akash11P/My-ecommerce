import Link from 'next/link';
import { Store } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-border bg-background text-foreground mt-auto">
      <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Store Name & Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity"
          >
            <Store className="h-5 w-5 text-primary" />
            <span>Store</span>
          </Link>

          {/* Copyright Line & Admin Link */}
          <div className="flex items-center gap-4 text-xs sm:text-sm text-muted-foreground">
            <p>&copy; {currentYear} Store. All rights reserved.</p>
            <span className="text-border">|</span>
            <Link
              href="/admin"
              className="hover:text-primary transition-colors flex items-center gap-1 font-medium"
              title="Restricted Admin Panel"
            >
              <span>Admin Portal</span>
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
