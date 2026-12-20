'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { 
  TrendingUp, 
  TrendingDown, 
  ArrowRight, 
  Package, 
  DollarSign, 
  ShoppingBag, 
  Users, 
  AlertTriangle,
  CheckCircle2,
  Edit,
  Trash2,
  Eye,
  Plus
} from 'lucide-react';

// ----------------------------------------------------
// Type Definitions for Admin Cards
// ----------------------------------------------------

export interface AdminStatCardProps {
  type: 'stat';
  title: string;
  value: string | number;
  change?: string;
  isPositive?: boolean;
  icon?: 'dollar' | 'orders' | 'products' | 'users' | 'warning';
  description?: string;
  badgeText?: string;
}

export interface AdminProductCardProps {
  type: 'product';
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  status: 'In Stock' | 'Low Stock' | 'Out of Stock';
  image: string;
  slug: string;
  onEdit?: (id: string) => void;
  onDelete?: (id: string) => void;
  onToggleStock?: (id: string, newStock: number) => void;
}

export interface AdminActionCardProps {
  type: 'action';
  title: string;
  description: string;
  actionText: string;
  actionHref?: string;
  onActionClick?: () => void;
  icon?: React.ReactNode;
}

export type AdminCardProps = AdminStatCardProps | AdminProductCardProps | AdminActionCardProps;

// ----------------------------------------------------
// AdminCard Component Implementation
// ----------------------------------------------------

export default function AdminCard(props: AdminCardProps) {
  // 1. STAT CARD RENDER
  if (props.type === 'stat') {
    const { title, value, change, isPositive = true, icon = 'dollar', description, badgeText } = props;

    const renderIcon = () => {
      switch (icon) {
        case 'dollar':
          return <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
        case 'orders':
          return <ShoppingBag className="h-5 w-5 text-emerald-600 dark:text-emerald-400" />;
        case 'products':
          return <Package className="h-5 w-5 text-purple-600 dark:text-purple-400" />;
        case 'users':
          return <Users className="h-5 w-5 text-amber-600 dark:text-amber-400" />;
        case 'warning':
          return <AlertTriangle className="h-5 w-5 text-rose-600 dark:text-rose-400" />;
        default:
          return <DollarSign className="h-5 w-5 text-blue-600 dark:text-blue-400" />;
      }
    };

    return (
      <div className="relative overflow-hidden rounded-xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:shadow-md">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {title}
          </span>
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-muted">
            {renderIcon()}
          </div>
        </div>

        <div className="mt-3 flex items-baseline justify-between">
          <h3 className="text-2xl font-extrabold text-foreground tracking-tight">
            {value}
          </h3>
          {badgeText && (
            <span className="rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium text-primary">
              {badgeText}
            </span>
          )}
        </div>

        {(change || description) && (
          <div className="mt-3 flex items-center gap-2 text-xs font-medium">
            {change && (
              <span
                className={`inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 font-bold ${
                  isPositive
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
                    : 'bg-rose-500/10 text-rose-600 dark:text-rose-400'
                }`}
              >
                {isPositive ? (
                  <TrendingUp className="h-3.5 w-3.5" />
                ) : (
                  <TrendingDown className="h-3.5 w-3.5" />
                )}
                {change}
              </span>
            )}
            {description && (
              <span className="text-muted-foreground">{description}</span>
            )}
          </div>
        )}
      </div>
    );
  }

  // 2. PRODUCT MANAGEMENT CARD RENDER
  if (props.type === 'product') {
    const { id, name, category, price, stock: initialStock, status: initialStatus, image, slug, onEdit, onDelete } = props;
    const [currentStock, setCurrentStock] = useState(initialStock);
    const [isRestocking, setIsRestocking] = useState(false);

    const handleQuickRestock = () => {
      const newStock = currentStock + 10;
      setCurrentStock(newStock);
      if (props.onToggleStock) {
        props.onToggleStock(id, newStock);
      }
      setIsRestocking(true);
      setTimeout(() => setIsRestocking(false), 1200);
    };

    const statusBadgeColor =
      currentStock > 10
        ? 'bg-emerald-500/10 text-emerald-600 border-emerald-500/20'
        : currentStock > 0
        ? 'bg-amber-500/10 text-amber-600 border-amber-500/20'
        : 'bg-rose-500/10 text-rose-600 border-rose-500/20';

    const stockStatusText =
      currentStock > 10 ? 'In Stock' : currentStock > 0 ? 'Low Stock' : 'Out of Stock';

    return (
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-border bg-card p-4 shadow-xs transition-all duration-200 hover:shadow-md">
        {/* Product Image & Info */}
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex h-16 w-16 flex-shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
            {image?.trim() ? (
              <Image
                src={image.trim()}
                alt={name}
                fill
                unoptimized
                className="object-cover object-center"
              />
            ) : (
              <Package className="h-6 w-6 text-muted-foreground" />
            )}
          </div>

          <div className="space-y-1 min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                {category}
              </span>
              <span className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-bold ${statusBadgeColor}`}>
                {stockStatusText}
              </span>
            </div>
            <h4 className="text-base font-bold text-foreground truncate">
              {name}
            </h4>
            <p className="text-sm font-semibold text-primary">
              ${price.toFixed(2)}
            </p>
          </div>
        </div>

        {/* Admin Controls */}
        <div className="flex flex-wrap items-center justify-between sm:justify-end gap-3 w-full sm:w-auto pt-3 sm:pt-0 border-t sm:border-t-0 border-border">
          {/* Stock Counter */}
          <div className="flex items-center gap-2 bg-muted px-3 py-1.5 rounded-lg border border-border">
            <span className="text-xs text-muted-foreground font-medium">Stock:</span>
            <span className="text-xs font-extrabold text-foreground">{currentStock}</span>
          </div>

          {/* Quick Restock Button */}
          <button
            type="button"
            onClick={handleQuickRestock}
            className="inline-flex items-center gap-1 rounded-lg bg-primary/10 px-3 py-2 text-xs font-bold text-primary hover:bg-primary/20 transition-colors min-h-[36px]"
          >
            {isRestocking ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                <span>+10 Added</span>
              </>
            ) : (
              <>
                <Plus className="h-3.5 w-3.5" />
                <span>+10 Stock</span>
              </>
            )}
          </button>

          {/* Actions */}
          <div className="flex items-center gap-1">
            <Link
              href={`/products/${slug}`}
              className="p-2 text-muted-foreground hover:text-foreground hover:bg-muted rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
              title="View Product Page"
            >
              <Eye className="h-4 w-4" />
            </Link>

            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(id)}
                className="p-2 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                title="Edit Product Details"
              >
                <Edit className="h-4 w-4" />
              </button>
            )}

            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(id)}
                className="p-2 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors min-h-[36px] min-w-[36px] flex items-center justify-center"
                title="Delete Product"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // 3. ACTION CARD RENDER
  if (props.type === 'action') {
    const { title, description, actionText, actionHref, onActionClick, icon } = props;

    return (
      <div className="flex flex-col justify-between rounded-xl border border-border bg-card p-5 shadow-xs transition-all duration-200 hover:shadow-md">
        <div>
          <div className="flex items-center gap-3">
            {icon && (
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                {icon}
              </div>
            )}
            <h4 className="text-base font-bold text-foreground">{title}</h4>
          </div>
          <p className="mt-2 text-xs text-muted-foreground leading-relaxed">
            {description}
          </p>
        </div>

        <div className="mt-4 pt-3 border-t border-border">
          {actionHref ? (
            <Link
              href={actionHref}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>{actionText}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={onActionClick}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
            >
              <span>{actionText}</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>
    );
  }

  return null;
}
