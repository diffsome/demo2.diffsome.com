'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ProductCategory } from '@/types';
import { useState } from 'react';

interface CategoryFilterProps {
  categories: ProductCategory[];
  currentCategory?: string;
  currentSearch?: string;
  currentMinPrice?: string;
  currentMaxPrice?: string;
}

export default function CategoryFilter({
  categories,
  currentCategory,
  currentSearch,
  currentMinPrice,
  currentMaxPrice,
}: CategoryFilterProps) {
  const router = useRouter();
  const [search, setSearch] = useState(currentSearch || '');

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (search.trim()) {
      params.set('search', search.trim());
    }
    if (currentMinPrice) params.set('min_price', currentMinPrice);
    if (currentMaxPrice) params.set('max_price', currentMaxPrice);

    const query = params.toString();
    router.push(query ? `/?${query}` : '/');
  };

  const buildUrl = (overrides: {
    category?: string | null;
    minPrice?: string;
    maxPrice?: string;
  } = {}) => {
    const params = new URLSearchParams();

    // Category
    const category = overrides.category !== undefined ? overrides.category : currentCategory;
    if (category) params.set('category', category);

    // Search
    if (currentSearch) params.set('search', currentSearch);

    // Price
    const minPrice = overrides.minPrice !== undefined ? overrides.minPrice : currentMinPrice;
    const maxPrice = overrides.maxPrice !== undefined ? overrides.maxPrice : currentMaxPrice;
    if (minPrice) params.set('min_price', minPrice);
    if (maxPrice) params.set('max_price', maxPrice);

    const query = params.toString();
    return query ? `/?${query}` : '/';
  };

  const getPriceRangeValue = () => {
    if (!currentMinPrice && !currentMaxPrice) return 'all';
    if (!currentMinPrice && currentMaxPrice === '50') return 'under-50';
    if (currentMinPrice === '50' && currentMaxPrice === '100') return '50-100';
    if (currentMinPrice === '100' && !currentMaxPrice) return 'over-100';
    return 'custom';
  };

  const currentPriceRange = getPriceRangeValue();

  const priceRanges = [
    { label: 'All', value: 'all', min: '', max: '' },
    { label: 'Under $50', value: 'under-50', min: '', max: '50' },
    { label: '$50 - $100', value: '50-100', min: '50', max: '100' },
    { label: 'Over $100', value: 'over-100', min: '100', max: '' },
  ];

  return (
    <div className="space-y-6">
      {/* Search */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-3">Search</h3>
        <form onSubmit={handleSearch} className="relative">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="input pr-10"
          />
          <button
            type="submit"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </button>
        </form>
      </div>

      {/* Categories */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-3">Categories</h3>
        <ul className="space-y-1">
          <li>
            <Link
              href={buildUrl({ category: null })}
              className={`flex items-center justify-between py-2 px-3 rounded-lg transition-colors ${
                !currentCategory && !currentSearch
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              <span>All</span>
            </Link>
          </li>
          {categories.map((category) => (
            <li key={category.id}>
              <Link
                href={buildUrl({ category: category.slug })}
                className={`flex items-center justify-between py-2 px-3 rounded-lg transition-colors ${
                  currentCategory === category.slug
                    ? 'bg-blue-600/20 text-blue-400'
                    : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
                }`}
              >
                <span>{category.name}</span>
                <span className="text-xs bg-zinc-800 px-2 py-0.5 rounded-full">
                  {category.products_count}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>

      {/* Price Range */}
      <div>
        <h3 className="text-sm font-semibold uppercase tracking-wider mb-3">Price Range</h3>
        <div className="space-y-1">
          {priceRanges.map((range) => (
            <Link
              key={range.value}
              href={buildUrl({ minPrice: range.min, maxPrice: range.max })}
              className={`block w-full text-left py-2 px-3 rounded-lg transition-colors ${
                currentPriceRange === range.value
                  ? 'bg-blue-600/20 text-blue-400'
                  : 'text-zinc-400 hover:text-white hover:bg-zinc-800'
              }`}
            >
              {range.label}
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
