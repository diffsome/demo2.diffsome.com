'use client';

import { useCart, useAuth, useCurrency } from '@diffsome/react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import type { CartItem } from '@/types';

export default function CartPage() {
  const { cart, loading, updateItem, removeItem, itemCount } = useCart();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { formatPrice } = useCurrency();
  const router = useRouter();
  const [updatingItems, setUpdatingItems] = useState<Set<number>>(new Set());

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-theme-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-zinc-500 mb-6">Please log in to use the cart.</p>
          <Link href="/auth/login" className="btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }

  const handleUpdateQuantity = async (itemId: number, newQuantity: number) => {
    setUpdatingItems((prev) => new Set(prev).add(itemId));
    try {
      await updateItem(itemId, newQuantity);
    } finally {
      setUpdatingItems((prev) => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  const handleRemove = async (itemId: number) => {
    setUpdatingItems((prev) => new Set(prev).add(itemId));
    try {
      await removeItem(itemId);
    } finally {
      setUpdatingItems((prev) => {
        const next = new Set(prev);
        next.delete(itemId);
        return next;
      });
    }
  };

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <svg className="w-16 h-16 mx-auto text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
          </svg>
          <h2 className="text-xl font-semibold mb-2">Your cart is empty</h2>
          <p className="text-zinc-500 mb-6">Add some products you love!</p>
          <Link href="/" className="btn-primary">
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <h1 className="text-3xl font-bold mb-8">Shopping Cart</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item: CartItem) => {
              const imageUrl = item.thumbnail || item.variant?.image || item.product?.images?.[0];
              const productSlug = item.product?.slug || '';
              const productName = item.product_name || item.product?.name || 'Product';
              const maxStock = item.variant?.stock_quantity ?? item.product?.stock_quantity ?? 99;

              return (
                <div
                  key={item.id}
                  className={`card p-4 flex gap-4 ${updatingItems.has(item.id) ? 'opacity-50' : ''}`}
                >
                  {/* Product Image */}
                  <Link href={`/${productSlug}`} className="flex-shrink-0">
                    <div className="w-24 h-24 md:w-32 md:h-32 bg-zinc-800 rounded-lg overflow-hidden relative">
                      {imageUrl ? (
                        <Image
                          src={imageUrl}
                          alt={productName}
                          fill
                          className="object-cover"
                          sizes="128px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-zinc-600">
                          <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        </div>
                      )}
                    </div>
                  </Link>

                  {/* Product Info */}
                  <div className="flex-1 min-w-0">
                    <Link href={`/${productSlug}`}>
                      <h3 className="font-medium hover:text-blue-400 transition-colors line-clamp-2">
                        {productName}
                      </h3>
                    </Link>

                    {/* Variant / Options */}
                    {(item.variant_name || item.options) && (
                      <p className="text-sm text-zinc-400 mt-1">
                        {item.variant_name || Object.values(item.options || {}).join(' / ')}
                      </p>
                    )}

                    <div className="flex items-center gap-2 mt-2">
                      <p className="text-lg font-bold">
                        {formatPrice(item.price)}
                      </p>
                      {item.quantity > 1 && (
                        <span className="text-sm text-zinc-500">
                          ({formatPrice(item.price * item.quantity)})
                        </span>
                      )}
                    </div>

                    {/* Out of stock warning */}
                    {item.in_stock === false && (
                      <p className="text-sm text-red-500 mt-1">Out of stock</p>
                    )}

                    <div className="flex items-center justify-between mt-4">
                      {/* Quantity */}
                      <div className="flex items-center border border-zinc-700 rounded-lg">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          disabled={item.quantity <= 1 || updatingItems.has(item.id)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 12H4" />
                          </svg>
                        </button>
                        <span className="w-10 text-center font-medium text-sm">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          disabled={item.quantity >= maxStock || updatingItems.has(item.id)}
                          className="w-8 h-8 flex items-center justify-center text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                      </div>

                      {/* Remove Button */}
                      <button
                        onClick={() => handleRemove(item.id)}
                        disabled={updatingItems.has(item.id)}
                        className="text-zinc-500 hover:text-red-500 transition-colors"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-zinc-400">Items</span>
                  <span>{itemCount}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Subtotal</span>
                  <span>{formatPrice(cart.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-zinc-400">Shipping</span>
                  <span className="text-green-500">Free</span>
                </div>
              </div>

              <hr className="my-4 border-zinc-800" />

              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span className="text-blue-500">{formatPrice(cart.total)}</span>
              </div>

              <button
                onClick={() => router.push('/shop/checkout')}
                className="btn-primary w-full mt-6"
              >
                Checkout
              </button>

              <Link
                href="/"
                className="block text-center text-zinc-400 hover:text-white transition-colors mt-4 text-sm"
              >
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
