import Link from 'next/link';
import { Store } from 'lucide-react';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="w-full border-t border-slate-200 bg-background text-foreground dark:border-slate-800 mt-auto">
      <div className="container mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
          {/* Store Name & Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 text-lg font-bold tracking-tight text-foreground hover:opacity-80 transition-opacity"
          >
            <Store className="h-5 w-5 text-blue-600" />
            <span>Store</span>
          </Link>

          {/* Copyright Line */}
          <p className="text-center text-xs sm:text-sm text-foreground/60">
            &copy; {currentYear} Store. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}

