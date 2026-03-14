import { getClient } from '@/lib/server';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import Link from 'next/link';
import AddToCartSection from '@/components/shop/AddToCartSection';
import ProductImageGallery from '@/components/shop/ProductImageGallery';
import ProductReviews from '@/components/shop/ProductReviews';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  try {
    const product = await client.shop.getProduct(slug);
    return {
      title: `${product.name} - HOODIE`,
      description: product.description?.slice(0, 160),
      openGraph: {
        images: product.images?.[0] ? [product.images[0]] : [],
      },
    };
  } catch {
    return {
      title: 'Product Not Found - HOODIE',
    };
  }
}

export default async function ProductDetailPage({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  let product: any = null;
  let relatedProducts: any[] = [];

  try {
    product = await client.shop.getProduct(slug);

    // Fetch related products from same category
    if (product.category) {
      const related = await client.shop.listProducts({
        category: product.category.slug,
        per_page: 4,
      });
      relatedProducts = related.data.filter((p: any) => p.id !== product!.id).slice(0, 4);
    }
  } catch {
    notFound();
  }

  if (!product) {
    notFound();
  }

  const hasDiscount = product.regular_price && product.regular_price > product.sale_price;
  const discountPercent = hasDiscount
    ? Math.round(((product.regular_price! - product.sale_price) / product.regular_price!) * 100)
    : 0;

  return (
    <div className="min-h-screen">
      {/* Breadcrumb */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4">
        <nav className="flex items-center gap-2 text-sm text-zinc-500">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          {product.category && (
            <>
              <Link
                href={`/?category=${product.category.slug}`}
                className="hover:text-white transition-colors"
              >
                {product.category.name}
              </Link>
              <span>/</span>
            </>
          )}
          <span className="text-zinc-300">{product.name}</span>
        </nav>
      </div>

      {/* Product Details */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <ProductImageGallery images={product.images} name={product.name} />

          {/* Product Info */}
          <div className="space-y-6">
            {/* Category & Badges */}
            <div className="flex items-center gap-3">
              {product.category && (
                <Link
                  href={`/?category=${product.category.slug}`}
                  className="text-sm text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {product.category.name}
                </Link>
              )}
              {hasDiscount && (
                <span className="badge badge-sale">-{discountPercent}% SALE</span>
              )}
              {product.is_featured && (
                <span className="badge badge-new">NEW</span>
              )}
            </div>

            {/* Title */}
            <h1 className="text-3xl md:text-4xl font-bold">{product.name}</h1>

            {/* Description */}
            {product.description && (
              <div className="prose prose-invert prose-zinc max-w-none">
                <p className="text-zinc-400 leading-relaxed whitespace-pre-line">
                  {product.description}
                </p>
              </div>
            )}

            {/* Add to Cart Section (includes price, options, stock, quantity) */}
            <AddToCartSection product={product} />

            {/* Features */}
            <div className="border-t border-zinc-800 pt-6 mt-8">
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-3 text-zinc-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                  </svg>
                  <span className="text-sm">Free Shipping</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  <span className="text-sm">7-Day Returns</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span className="text-sm">100% Authentic</span>
                </div>
                <div className="flex items-center gap-3 text-zinc-400">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                  </svg>
                  <span className="text-sm">Secure Checkout</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Product Reviews */}
      <ProductReviews productSlug={slug} />

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16 border-t border-zinc-800">
          <h2 className="text-2xl font-bold mb-8">Related Products</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {relatedProducts.map((related) => (
              <Link key={related.id} href={`/${related.slug}`} className="group">
                <div className="card">
                  <div className="product-image aspect-square bg-zinc-800 relative">
                    {related.images && related.images.length > 0 ? (
                      <Image
                        src={related.images[0]}
                        alt={related.name}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 50vw, 25vw"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-600">
                        <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                  </div>
                  <div className="p-4">
                    <h3 className="font-medium group-hover:text-blue-400 transition-colors line-clamp-1">
                      {related.name}
                    </h3>
                    <p className="font-bold mt-1">
                      {related.formatted_sale_price || `$${related.sale_price.toLocaleString()}`}
                    </p>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
