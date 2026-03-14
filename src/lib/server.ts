// Server-side SDK client for RSC (React Server Components)
// Use this for data fetching in server components

import { Diffsome } from '@diffsome/sdk';

let client: Diffsome | null = null;

/**
 * Get SDK client for server-side use
 * Use this in Server Components for data fetching
 *
 * @example
 * ```tsx
 * // In a Server Component (page.tsx without 'use client')
 * import { getClient } from '@/lib/server';
 *
 * export default async function Page() {
 *   const client = getClient();
 *   const products = await client.shop.listProducts();
 *   return <ProductList products={products.data} />;
 * }
 * ```
 */
export function getClient(): Diffsome {
  if (!client) {
    client = new Diffsome({
      tenantId: process.env.NEXT_PUBLIC_DIFFSOME_TENANT_ID!,
      apiKey: process.env.NEXT_PUBLIC_DIFFSOME_API_KEY!,
      baseUrl: process.env.NEXT_PUBLIC_DIFFSOME_BASE_URL,
    });
  }
  return client;
}

export { client };
