'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useWishlist, useAuth } from '@/lib';

interface WishlistButtonProps {
  productId: number;
  variantId?: number;
  size?: 'sm' | 'md' | 'lg';
  showLabel?: boolean;
  className?: string;
}

export default function WishlistButton({
  productId,
  variantId,
  size = 'md',
  showLabel = false,
  className = '',
}: WishlistButtonProps) {
  const { isInWishlist, toggleWishlist } = useWishlist();
  const { isAuthenticated } = useAuth();
  const router = useRouter();
  const [isToggling, setIsToggling] = useState(false);

  const inWishlist = isInWishlist(productId, variantId);

  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-10 h-10',
    lg: 'w-12 h-12',
  };

  const iconSizes = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const handleClick = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      router.push('/auth/login');
      return;
    }

    if (isToggling) return;

    setIsToggling(true);
    try {
      await toggleWishlist(productId, variantId);
    } catch (error) {
      console.error('Failed to toggle wishlist:', error);
    } finally {
      setIsToggling(false);
    }
  };

  return (
    <button
      onClick={handleClick}
      disabled={isToggling}
      className={`
        ${showLabel ? 'flex items-center gap-2 px-4 py-2' : `${sizeClasses[size]} flex items-center justify-center`}
        rounded-full transition-all duration-200
        ${inWishlist
          ? 'bg-red-500/20 text-red-500 hover:bg-red-500/30'
          : 'bg-zinc-800 text-zinc-400 hover:text-red-500 hover:bg-zinc-700'
        }
        disabled:opacity-50 disabled:cursor-not-allowed
        ${className}
      `}
      aria-label={inWishlist ? 'Remove from wishlist' : 'Add to wishlist'}
    >
      {isToggling ? (
        <svg className={`${iconSizes[size]} animate-spin`} viewBox="0 0 24 24">
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
            fill="none"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          />
        </svg>
      ) : (
        <svg
          className={iconSizes[size]}
          fill={inWishlist ? 'currentColor' : 'none'}
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
          />
        </svg>
      )}
      {showLabel && (
        <span className="text-sm font-medium">
          {inWishlist ? 'Saved' : 'Save'}
        </span>
      )}
    </button>
  );
}
