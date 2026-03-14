'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Product, ProductVariant } from '@/types';

interface ProductOptionSelectorProps {
  product: Product;
  onVariantChange: (variant: ProductVariant | null, selectedOptions: Record<string, string>) => void;
}

interface ExtractedOption {
  name: string;
  values: string[];
}

export default function ProductOptionSelector({ product, onVariantChange }: ProductOptionSelectorProps) {
  const variants = product.variants || [];

  // Extract attributes from variants' option_values
  const extractedOptions = useMemo((): ExtractedOption[] => {
    // First check if product has attributes array
    if (product.attributes && product.attributes.length > 0) {
      return product.attributes.map(attr => ({
        name: attr.name,
        values: attr.values?.map(v => v.value) || []
      }));
    }

    // Otherwise extract from variants
    const optionMap = new Map<string, Set<string>>();

    variants.forEach((variant) => {
      if (variant.option_values) {
        Object.entries(variant.option_values).forEach(([name, value]) => {
          if (!optionMap.has(name)) {
            optionMap.set(name, new Set());
          }
          optionMap.get(name)!.add(value);
        });
      }
    });

    return Array.from(optionMap.entries()).map(([name, values]) => ({
      name,
      values: Array.from(values),
    }));
  }, [product.attributes, variants]);

  // Calculate initial options from first variant or first values
  const getInitialOptions = (): Record<string, string> => {
    // If first variant exists, use its option values
    const firstVariant = variants.find(v => v.is_active && v.in_stock) || variants[0];
    if (firstVariant?.option_values) {
      return { ...firstVariant.option_values };
    }

    // Otherwise use first value of each option
    const initial: Record<string, string> = {};
    extractedOptions.forEach((option) => {
      if (option.values.length > 0) {
        initial[option.name] = option.values[0];
      }
    });
    return initial;
  };

  const [selectedOptions, setSelectedOptions] = useState<Record<string, string>>(getInitialOptions);

  // Find matching variant based on selected options
  const selectedVariant = useMemo(() => {
    if (Object.keys(selectedOptions).length === 0) return null;

    return variants.find((variant) => {
      if (!variant.option_values || !variant.is_active) return false;
      return Object.entries(selectedOptions).every(
        ([optionName, optionValue]) => variant.option_values[optionName] === optionValue
      );
    }) || null;
  }, [selectedOptions, variants]);

  // Notify parent of variant change
  useEffect(() => {
    onVariantChange(selectedVariant, selectedOptions);
  }, [selectedVariant, selectedOptions, onVariantChange]);

  // Check if option value has stock
  const hasStock = (optionName: string, optionValue: string): boolean => {
    const testOptions = { ...selectedOptions, [optionName]: optionValue };

    const matchingVariant = variants.find((variant) => {
      if (!variant.option_values || !variant.is_active) return false;
      return Object.entries(testOptions).every(
        ([name, value]) => variant.option_values[name] === value
      );
    });

    return matchingVariant?.in_stock ?? false;
  };

  const handleOptionChange = (optionName: string, optionValue: string) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [optionName]: optionValue,
    }));
  };

  if (extractedOptions.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4">
      {extractedOptions.map((option) => (
        <div key={option.name}>
          <label className="block text-sm font-medium text-zinc-300 mb-2">
            {option.name}
          </label>
          <div className="flex flex-wrap gap-2">
            {option.values.map((value) => {
              const isSelected = selectedOptions[option.name] === value;
              const inStock = hasStock(option.name, value);

              return (
                <button
                  key={value}
                  onClick={() => handleOptionChange(option.name, value)}
                  className={`
                    px-4 py-2 rounded-lg border text-sm font-medium transition-all
                    ${isSelected
                      ? 'border-blue-500 bg-blue-500/20 text-blue-400'
                      : 'border-zinc-700 hover:border-zinc-500 text-zinc-300'
                    }
                    ${!inStock ? 'opacity-50' : ''}
                  `}
                >
                  {value}
                  {!inStock && (
                    <span className="ml-1 text-xs text-zinc-500">(Sold Out)</span>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      ))}

      {/* Selected variant info */}
      {selectedVariant && (
        <div className="pt-2 text-sm text-zinc-400">
          Selected: {selectedVariant.option_string}
          {!selectedVariant.in_stock && (
            <span className="ml-2 text-red-500">Sold Out</span>
          )}
        </div>
      )}
    </div>
  );
}
