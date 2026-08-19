import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/contexts/CartContext";
import CartDrawer from "@/components/CartDrawer";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});



export const metadata: Metadata = {
  title: {
    default: "Store | Premium Online Shopping",
    template: "%s | Store",
  },
  description:
    "Discover curated collections, handcrafted essentials, and premium products with fast delivery.",
  icons: {
    icon: "/favicon.ico",
  },
  openGraph: {
    title: "Store | Premium Online Shopping",
    description:
      "Discover curated collections, handcrafted essentials, and premium products with fast delivery.",
    url: "/",
    siteName: "Store",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Store | Premium Online Shopping",
    description:
      "Discover curated collections, handcrafted essentials, and premium products with fast delivery.",
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <CartProvider>
          {children}
          <CartDrawer />
        </CartProvider>
      </body>
    </html>
  );
}

