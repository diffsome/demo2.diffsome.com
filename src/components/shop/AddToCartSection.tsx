'use client';

import { useState, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useCart, useAuth, useCurrency } from '@/lib';
import type { Product, ProductVariant } from '@/types';
import ProductOptionSelector from './ProductOptionSelector';
import WishlistButton from './WishlistButton';

interface AddToCartSectionProps {
  product: Product;
}

export default function AddToCartSection({ product }: AddToCartSectionProps) {
  const { addToCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { formatPrice } = useCurrency();
  const router = useRouter();

  const variants = product.variants || [];

  // Check if product has options (either via has_options flag or variants array)
  const hasOptions = product.has_options || variants.length > 0;

  // Get initial variant (first in-stock variant or first variant)
  const getInitialVariant = (): ProductVariant | null => {
    if (!hasOptions || variants.length === 0) return null;
    return variants.find(v => v.is_active && v.in_stock) || variants[0] || null;
  };

  const [quantity, setQuantity] = useState(1);
  const [isAdding, setIsAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(getInitialVariant);
  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(
    () => getInitialVariant()?.option_values || {}
  );

  const handleVariantChange = useCallback((variant: ProductVariant | null, options: Record<string, string>) => {
    setSelectedVariant(variant);
    setSelectedOptions(options);
    setQuantity(1); // Reset quantity when variant changes
  }, []);

  // Get current stock and price based on variant or product
  const currentStock = hasOptions
    ? (selectedVariant?.stock_quantity ?? 0)
    : product.stock_quantity;

  const currentPrice = hasOptions
    ? (selectedVariant?.final_price ?? product.sale_price)
    : product.sale_price;

  const currentRegularPrice = hasOptions
    ? (selectedVariant?.regular_price ?? product.regular_price)
    : product.regular_price;

  const inStock = hasOptions
    ? (selectedVariant?.in_stock ?? false)
    : product.in_stock;

  const isOutOfStock = !inStock;
  const needsVariantSelection = hasOptions && !selectedVariant;

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (needsVariantSelection) {
      alert('Please select options.');
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id, selectedOptions);
      setAdded(true);
      setTimeout(() => setAdded(false), 3000);
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const handleBuyNow = async () => {
    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (needsVariantSelection) {
      alert('Please select options.');
      return;
    }

    setIsAdding(true);
    try {
      await addToCart(product.id, quantity, selectedVariant?.id, selectedOptions);
      router.push('/shop/checkout');
    } catch (error) {
      console.error('Failed to add to cart:', error);
      alert('Failed to add to cart.');
    } finally {
      setIsAdding(false);
    }
  };

  const hasDiscount = currentRegularPrice && currentRegularPrice > currentPrice;

  return (
    <div className="space-y-6">
      {/* Price display */}
      <div className="flex items-baseline gap-4">
        <span className="text-3xl font-bold">
          {formatPrice(currentPrice)}
        </span>
        {hasDiscount && (
          <span className="text-xl text-zinc-500 line-through">
            {formatPrice(currentRegularPrice)}
          </span>
        )}
      </div>

      {/* Option selector */}
      {hasOptions && (
        <ProductOptionSelector
          product={product}
          onVariantChange={handleVariantChange}
        />
      )}

      {/* Stock status */}
      <div className="flex items-center gap-2">
        {inStock ? (
          <>
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            <span className="text-green-500 text-sm">In Stock ({currentStock})</span>
          </>
        ) : (
          <>
            <span className="w-2 h-2 bg-red-500 rounded-full" />
            <span className="text-red-500 text-sm">Out of Stock</span>
          </>
        )}
      </div>

      {/* Quantity selector */}
      <div className="flex items-center gap-4">
        <span className="text-sm text-zinc-400">Quantity</span>
        <div className="flex items-center border border-zinc-700 rounded-lg">
          <button
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
            </svg>
          </button>
          <span className="w-12 text-center font-medium">{quantity}</span>
          <button
            onClick={() => setQuantity((q) => Math.min(currentStock, q + 1))}
            disabled={quantity >= currentStock || isOutOfStock}
            className="w-10 h-10 flex items-center justify-center text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
          </button>
        </div>
      </div>

      {/* Total */}
      {quantity > 0 && (
        <div className="flex justify-between items-center py-3 border-t border-zinc-800">
          <span className="text-zinc-400">Total</span>
          <span className="text-xl font-bold text-blue-400">
            {formatPrice(currentPrice * quantity)}
          </span>
        </div>
      )}

      {/* Buttons */}
      <div className="flex gap-3 items-center">
        <button
          onClick={handleAddToCart}
          disabled={isOutOfStock || isAdding || needsVariantSelection}
          className={`flex-1 py-4 px-6 rounded-lg font-medium transition-all flex items-center justify-center gap-2 ${
            added
              ? 'bg-green-600 text-white'
              : 'bg-zinc-800 hover:bg-zinc-700 text-white border border-zinc-700'
          } disabled:opacity-50 disabled:cursor-not-allowed`}
        >
          {isAdding ? (
            <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
            </svg>
          ) : added ? (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
              </svg>
              Added to Cart
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Add to Cart
            </>
          )}
        </button>

        <button
          onClick={handleBuyNow}
          disabled={isOutOfStock || isAdding || needsVariantSelection}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isOutOfStock ? 'Sold Out' : 'Buy Now'}
        </button>

        <WishlistButton
          productId={product.id}
          variantId={selectedVariant?.id}
          size="lg"
        />
      </div>
    </div>
  );
}
