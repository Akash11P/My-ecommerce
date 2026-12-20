'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Sparkles,
  MessageSquare,
  X,
  Send,
  ShoppingBag,
  Tag,
  CheckCircle2,
  Package,
  Bot,
  User,
  ArrowRight,
  RefreshCw,
  ExternalLink,
} from 'lucide-react';
import { useCart } from '@/contexts/CartContext';
import { usePromo, AVAILABLE_PROMOS } from '@/contexts/PromoContext';

interface Product {
  id: string;
  name: string;
  price: number;
  image_url: string;
  category: string;
  slug: string;
  description?: string;
}

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  timestamp: string;
  products?: Product[];
  promos?: typeof AVAILABLE_PROMOS;
}

export default function AiShoppingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      sender: 'ai',
      text: "👋 Hi there! I'm your AI Shopping Assistant. How can I help you find products, save money with promo codes, or track your orders today?",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      promos: AVAILABLE_PROMOS.slice(0, 2),
    },
  ]);
  const [isTyping, setIsTyping] = useState(false);
  const [allProducts, setAllProducts] = useState<Product[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const { addToCart, setIsCartOpen, subtotal } = useCart();
  const { applyPromo } = usePromo();
  const [appliedBadge, setAppliedBadge] = useState<string | null>(null);

  // Fetch product list for local AI recommendation matching
  useEffect(() => {
    fetch('/api/products')
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setAllProducts(data);
        }
      })
      .catch((err) => console.error('Failed to load assistant products:', err));
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputValue).trim();
    if (!text) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputValue('');
    setIsTyping(true);

    // AI Response generation logic
    setTimeout(() => {
      generateAiResponse(text);
    }, 700);
  };

  const generateAiResponse = (userInput: string) => {
    const query = userInput.toLowerCase();
    let responseText = '';
    let matchedProducts: Product[] | undefined;
    let matchedPromos: typeof AVAILABLE_PROMOS | undefined;

    // Check for Coupon / Discount queries
    if (
      query.includes('coupon') ||
      query.includes('promo') ||
      query.includes('discount') ||
      query.includes('offer') ||
      query.includes('deal') ||
      query.includes('save')
    ) {
      responseText =
        '🎉 Great news! Here are our active promo codes available right now. You can apply them directly below or at checkout!';
      matchedPromos = AVAILABLE_PROMOS;
    }
    // Check for Order / Shipping queries
    else if (
      query.includes('track') ||
      query.includes('order') ||
      query.includes('ship') ||
      query.includes('delivery') ||
      query.includes('status')
    ) {
      responseText =
        '📦 Orders are processed within 24 hours. You can track all your active purchases and shipment progress in your Profile & Orders page!';
    }
    // Check for Glasses / Eyewear queries
    else if (query.includes('glass') || query.includes('sunglass') || query.includes('eye')) {
      responseText =
        "🕶️ Here are our top-rated eyewear styles! You can even try them on virtually using your webcam on the product detail page.";
      matchedProducts = allProducts.filter(
        (p) =>
          p.category.toLowerCase().includes('sunglass') ||
          p.category.toLowerCase().includes('eyeglass') ||
          p.name.toLowerCase().includes('glass')
      );
    }
    // Check for Footwear / Shoes queries
    else if (query.includes('shoe') || query.includes('footwear') || query.includes('sneaker') || query.includes('boot')) {
      responseText = "👟 Here are our customer-favorite footwear picks:";
      matchedProducts = allProducts.filter(
        (p) =>
          p.category.toLowerCase().includes('footwear') ||
          p.name.toLowerCase().includes('shoe') ||
          p.name.toLowerCase().includes('sneaker')
      );
    }
    // Check for Electronics / Gadgets queries
    else if (query.includes('tech') || query.includes('electronic') || query.includes('headphone') || query.includes('gadget') || query.includes('audio')) {
      responseText = "🎧 Check out our popular electronic accessories and devices:";
      matchedProducts = allProducts.filter(
        (p) =>
          p.category.toLowerCase().includes('electronic') ||
          p.name.toLowerCase().includes('headphone') ||
          p.name.toLowerCase().includes('speaker')
      );
    }
    // General Product Search / Fallback
    else {
      const searchHits = allProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(query) ||
          p.description?.toLowerCase().includes(query) ||
          p.category.toLowerCase().includes(query)
      );

      if (searchHits.length > 0) {
        responseText = `✨ I found ${searchHits.length} items matching "${userInput}":`;
        matchedProducts = searchHits.slice(0, 4);
      } else {
        responseText =
          "✨ Here are some of our best-selling items you might love! If you have something specific in mind, try searching by category like 'glasses', 'accessories', or ask about active coupons.";
        matchedProducts = allProducts.slice(0, 3);
      }
    }

    const aiMsg: Message = {
      id: `ai-${Date.now()}`,
      sender: 'ai',
      text: responseText,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      products: matchedProducts,
      promos: matchedPromos,
    };

    setMessages((prev) => [...prev, aiMsg]);
    setIsTyping(false);
  };

  const handleApplyCoupon = (code: string) => {
    const success = applyPromo(code, subtotal);
    if (success) {
      setAppliedBadge(code);
      setTimeout(() => setAppliedBadge(null), 3000);
    }
  };

  return (
    <>
      {/* Floating Toggle Trigger Button */}
      <div className="fixed bottom-6 right-6 z-50">
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="group relative flex h-14 w-14 items-center justify-center rounded-full bg-gradient-to-r from-primary to-indigo-600 text-white shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-primary/30"
          aria-label="Open AI Assistant"
        >
          {isOpen ? (
            <X className="h-6 w-6" />
          ) : (
            <>
              <Sparkles className="h-6 w-6 animate-pulse" />
              {/* Online indicator badge */}
              <span className="absolute top-0 right-0 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-emerald-500 border-2 border-white dark:border-slate-900"></span>
              </span>
            </>
          )}
        </button>
      </div>

      {/* Chat Window Dialog */}
      {isOpen && (
        <div className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[580px] max-h-[80vh] flex flex-col rounded-2xl border border-border bg-card/95 backdrop-blur-xl shadow-2xl text-card-foreground animate-in slide-in-from-bottom-5 fade-in duration-200 overflow-hidden">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-border bg-muted/40 px-4 py-3.5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-tr from-primary to-purple-600 text-white shadow-md">
                <Bot className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  AI Shopping Concierge
                  <span className="inline-flex items-center rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-semibold text-primary">
                    24/7
                  </span>
                </h3>
                <p className="text-[11px] text-muted-foreground">Smart recommendations & savings</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="rounded-lg p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Quick Action Chips */}
          <div className="flex gap-2 overflow-x-auto px-4 py-2 border-b border-border/60 bg-muted/20 scrollbar-none text-xs">
            <button
              type="button"
              onClick={() => handleSendMessage('What coupon codes are active?')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-foreground/80 hover:border-primary hover:text-primary transition-all shadow-xs"
            >
              <Tag className="h-3 w-3 text-emerald-500" />
              <span>Promo Codes</span>
            </button>
            <button
              type="button"
              onClick={() => handleSendMessage('Suggest eyeglasses and sunglasses')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-foreground/80 hover:border-primary hover:text-primary transition-all shadow-xs"
            >
              <Sparkles className="h-3 w-3 text-indigo-500" />
              <span>Eyewear</span>
            </button>
            <button
              type="button"
              onClick={() => handleSendMessage('Show me shoes and footwear')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-foreground/80 hover:border-primary hover:text-primary transition-all shadow-xs"
            >
              <ShoppingBag className="h-3 w-3 text-amber-500" />
              <span>Footwear</span>
            </button>
            <button
              type="button"
              onClick={() => handleSendMessage('How can I track my order?')}
              className="flex items-center gap-1.5 whitespace-nowrap rounded-full border border-border bg-background px-3 py-1 text-foreground/80 hover:border-primary hover:text-primary transition-all shadow-xs"
            >
              <Package className="h-3 w-3 text-blue-500" />
              <span>Track Order</span>
            </button>
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex gap-3 ${msg.sender === 'user' ? 'flex-row-reverse' : 'flex-row'}`}
              >
                <div
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    msg.sender === 'user'
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white'
                  }`}
                >
                  {msg.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>

                <div className={`space-y-2 max-w-[82%]`}>
                  <div
                    className={`rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-primary text-primary-foreground rounded-tr-none'
                        : 'bg-muted/70 text-foreground rounded-tl-none border border-border/50'
                    }`}
                  >
                    <p>{msg.text}</p>
                    <span className="block mt-1 text-[10px] opacity-60 text-right">
                      {msg.timestamp}
                    </span>
                  </div>

                  {/* Render Recommended Product Cards in Chat */}
                  {msg.products && msg.products.length > 0 && (
                    <div className="grid grid-cols-1 gap-2 pt-1">
                      {msg.products.map((prod) => (
                        <div
                          key={prod.id}
                          className="flex items-center gap-3 rounded-xl border border-border bg-background p-2 shadow-xs hover:border-primary transition-all"
                        >
                          <div className="relative h-12 w-12 shrink-0 overflow-hidden rounded-lg bg-muted border border-border">
                            {prod.image_url ? (
                              <Image
                                src={prod.image_url}
                                alt={prod.name}
                                fill
                                unoptimized
                                className="object-cover"
                              />
                            ) : (
                              <ShoppingBag className="h-5 w-5 m-auto text-muted-foreground" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-xs font-semibold text-foreground truncate">
                              {prod.name}
                            </h4>
                            <p className="text-[11px] font-bold text-primary">
                              ${prod.price.toFixed(2)}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={async () => {
                              await addToCart(prod.id, 1);
                              setIsCartOpen(true);
                            }}
                            className="rounded-lg bg-primary/10 hover:bg-primary hover:text-primary-foreground p-1.5 text-primary text-xs font-semibold transition-all flex items-center gap-1 shrink-0"
                          >
                            <ShoppingBag className="h-3.5 w-3.5" />
                            <span>Add</span>
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Render Active Promo Cards in Chat */}
                  {msg.promos && msg.promos.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {msg.promos.map((p) => (
                        <div
                          key={p.code}
                          className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-2.5"
                        >
                          <div>
                            <div className="flex items-center gap-1.5">
                              <span className="rounded bg-emerald-600 px-2 py-0.5 text-[10px] font-black text-white uppercase tracking-wider">
                                {p.code}
                              </span>
                              <span className="text-[11px] text-muted-foreground font-medium">
                                {p.expiresText}
                              </span>
                            </div>
                            <p className="text-[11px] font-medium text-foreground mt-1">
                              {p.description}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleApplyCoupon(p.code)}
                            className="rounded-lg bg-emerald-600 px-2.5 py-1 text-xs font-bold text-white shadow-xs hover:bg-emerald-700 transition-colors shrink-0 flex items-center gap-1"
                          >
                            {appliedBadge === p.code ? (
                              <>
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Applied!</span>
                              </>
                            ) : (
                              <span>Apply</span>
                            )}
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white text-xs font-bold">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="flex items-center gap-1.5 rounded-2xl bg-muted px-4 py-3 rounded-tl-none">
                  <div className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce"></div>
                  <div className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce [animation-delay:0.2s]"></div>
                  <div className="h-2 w-2 rounded-full bg-foreground/40 animate-bounce [animation-delay:0.4s]"></div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Box */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage();
            }}
            className="border-t border-border bg-background p-3 flex items-center gap-2"
          >
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask about products, coupons, size..."
              className="flex-1 rounded-xl border border-border bg-muted/50 px-3.5 py-2 text-xs sm:text-sm text-foreground placeholder:text-muted-foreground focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary"
            />
            <button
              type="submit"
              disabled={!inputValue.trim()}
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground disabled:opacity-40 hover:bg-primary-hover transition-colors shrink-0"
              aria-label="Send message"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
