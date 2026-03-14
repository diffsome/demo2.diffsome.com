'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { useWishlist, useCart, useAuth, useCurrency } from '@/lib';

export default function WishlistPage() {
  const { items, loading, removeFromWishlist, moveToCart } = useWishlist();
  const { refresh: refreshCart } = useCart();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const { formatPrice } = useCurrency();
  const router = useRouter();
  const [movingIds, setMovingIds] = useState<Set<number>>(new Set());
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());

  // Wait for auth check
  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-theme-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  // Redirect to login if not authenticated
  if (!isAuthenticated) {
    router.push('/auth/login');
    return null;
  }

  const handleRemove = async (wishlistId: number) => {
    setRemovingIds(prev => new Set(prev).add(wishlistId));
    try {
      await removeFromWishlist(wishlistId);
    } catch (error) {
      console.error('Failed to remove from wishlist:', error);
    } finally {
      setRemovingIds(prev => {
        const next = new Set(prev);
        next.delete(wishlistId);
        return next;
      });
    }
  };

  const handleMoveToCart = async (wishlistId: number) => {
    setMovingIds(prev => new Set(prev).add(wishlistId));
    try {
      await moveToCart([wishlistId]);
      await refreshCart();
    } catch (error) {
      console.error('Failed to move to cart:', error);
    } finally {
      setMovingIds(prev => {
        const next = new Set(prev);
        next.delete(wishlistId);
        return next;
      });
    }
  };

  const handleMoveAllToCart = async () => {
    try {
      await moveToCart();
      await refreshCart();
    } catch (error) {
      console.error('Failed to move all to cart:', error);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold">My Wishlist</h1>
          <p className="text-zinc-400 mt-1">
            {items.length} {items.length === 1 ? 'item' : 'items'}
          </p>
        </div>
        {items.length > 0 && (
          <button
            onClick={handleMoveAllToCart}
            className="btn-primary"
          >
            Move All to Cart
          </button>
        )}
      </div>

      {/* Empty State */}
      {items.length === 0 ? (
        <div className="text-center py-16">
          <svg
            className="w-24 h-24 mx-auto text-zinc-600 mb-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1}
              d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
            />
          </svg>
          <h2 className="text-xl font-semibold mb-2">Your wishlist is empty</h2>
          <p className="text-zinc-400 mb-6">
            Save items you love by clicking the heart icon
          </p>
          <Link href="/" className="btn-primary">
            Start Shopping
          </Link>
        </div>
      ) : (
        /* Wishlist Items */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {items.map((item) => (
            <div
              key={item.id}
              className="card group relative"
            >
              {/* Product Image */}
              <Link href={`/${item.product?.slug}`}>
                <div className="aspect-square bg-zinc-800 relative overflow-hidden">
                  {item.product?.thumbnail ? (
                    <Image
                      src={item.product.thumbnail}
                      alt={item.product.name}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-300"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-600">
                      <svg className="w-16 h-16" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}

                  {/* Out of Stock Overlay */}
                  {item.product && !item.product.in_stock && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                      <span className="text-white font-medium">Sold Out</span>
                    </div>
                  )}
                </div>
              </Link>

              {/* Product Info */}
              <div className="p-4">
                <Link href={`/${item.product?.slug}`}>
                  <h3 className="font-medium group-hover:text-blue-400 transition-colors line-clamp-1">
                    {item.product?.name}
                  </h3>
                </Link>

                {/* Variant Info */}
                {item.variant?.option_values && (
                  <p className="text-sm text-zinc-400 mt-1">
                    {Object.values(item.variant.option_values).join(' / ')}
                  </p>
                )}

                {/* Price */}
                <div className="flex items-center gap-2 mt-2">
                  {item.product?.regular_price && item.product?.sale_price && item.product.regular_price > item.product.sale_price && (
                    <span className="text-zinc-500 line-through text-sm">
                      {formatPrice(item.product.regular_price)}
                    </span>
                  )}
                  <span className="font-bold text-lg">
                    {formatPrice(item.product?.sale_price ?? 0)}
                  </span>
                </div>

                {/* Actions */}
                <div className="flex gap-2 mt-4">
                  <button
                    onClick={() => handleMoveToCart(item.id)}
                    disabled={movingIds.has(item.id) || !item.product?.in_stock}
                    className="flex-1 py-2 px-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {movingIds.has(item.id) ? (
                      <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                      </svg>
                    )}
                    Add to Cart
                  </button>
                  <button
                    onClick={() => handleRemove(item.id)}
                    disabled={removingIds.has(item.id)}
                    className="p-2 bg-zinc-800 hover:bg-red-500/20 hover:text-red-500 text-zinc-400 rounded-lg transition-colors disabled:opacity-50"
                    aria-label="Remove from wishlist"
                  >
                    {removingIds.has(item.id) ? (
                      <svg className="w-5 h-5 animate-spin" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
