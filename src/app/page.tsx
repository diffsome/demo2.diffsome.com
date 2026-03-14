import { getClient } from '@/lib/server';
import { ProductCard } from '@/themes/hoodie';
import CategoryFilter from '@/components/shop/CategoryFilter';
import Link from 'next/link';
import { getPageContent, type PageContent } from '@/lib/site-content';

interface PageProps {
  searchParams: Promise<{
    category?: string;
    search?: string;
    page?: string;
    min_price?: string;
    max_price?: string;
  }>;
}

export default async function HomePage({ searchParams }: PageProps) {
  const params = await searchParams;
  const client = getClient();

  let products: any[] = [];
  let categories: any[] = [];
  let meta = { current_page: 1, last_page: 1, total: 0 };
  let pageContent: PageContent = {};

  try {
    const [productsRes, categoriesRes, content] = await Promise.all([
      client.shop.listProducts({
        category: params.category,
        search: params.search,
        page: params.page ? parseInt(params.page) : 1,
        per_page: 12,
        min_price: params.min_price ? parseFloat(params.min_price) : undefined,
        max_price: params.max_price ? parseFloat(params.max_price) : undefined,
      }),
      client.shop.listCategories(),
      getPageContent('home'),
    ]);

    products = productsRes.data;
    meta = productsRes.meta;
    categories = (categoriesRes as any).data || categoriesRes;
    pageContent = content;
  } catch (error) {
    console.error('Failed to fetch products:', error);
  }

  // Hero 콘텐츠 (API 또는 기본값)
  const hero = pageContent.hero || {
    title: 'Premium Hoodies',
    subtitle: 'Discover our collection of premium quality hoodies. Crafted with care for ultimate comfort and style.',
    cta_text: 'Shop Now',
    cta_link: '#products',
  };

  // Build pagination URL helper
  const buildPaginationUrl = (page: number) => {
    const urlParams = new URLSearchParams();
    if (params.category) urlParams.set('category', params.category);
    if (params.search) urlParams.set('search', params.search);
    if (params.min_price) urlParams.set('min_price', params.min_price);
    if (params.max_price) urlParams.set('max_price', params.max_price);
    urlParams.set('page', String(page));
    return `/?${urlParams.toString()}`;
  };

  return (
    <div className="min-h-screen">
      {/* Hero Section - 콘텐츠는 API에서 로드 */}
      <section className="relative bg-gradient-to-br from-zinc-900 via-zinc-900 to-blue-900/20 py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-6xl font-bold mb-6">
              <span className="bg-gradient-to-r from-white to-zinc-400 bg-clip-text text-transparent">
                {hero.title}
              </span>
            </h1>
            <p className="text-zinc-400 text-lg mb-8">
              {hero.subtitle}
            </p>
            <div className="flex gap-4">
              <Link href={hero.cta_link} className="btn-primary">
                {hero.cta_text}
              </Link>
              <Link href="/?category=new" className="btn-outline">
                New Arrivals
              </Link>
            </div>
          </div>
        </div>
        {/* Decorative Elements */}
        <div className="absolute top-0 right-0 w-1/2 h-full opacity-30 pointer-events-none">
          <div className="absolute top-1/4 right-1/4 w-64 h-64 bg-blue-500 rounded-full blur-[128px]" />
          <div className="absolute bottom-1/4 right-1/3 w-48 h-48 bg-purple-500 rounded-full blur-[96px]" />
        </div>
      </section>

      {/* Main Content */}
      <section id="products" className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 flex-shrink-0">
            <CategoryFilter
              categories={categories}
              currentCategory={params.category}
              currentSearch={params.search}
              currentMinPrice={params.min_price}
              currentMaxPrice={params.max_price}
            />
          </aside>

          {/* Product Grid */}
          <div className="flex-1">
            {/* Header */}
            <div className="flex items-center justify-between mb-8">
              <div>
                <h2 className="text-2xl font-bold">
                  {params.category
                    ? categories.find(c => c.slug === params.category)?.name || 'Products'
                    : params.search
                      ? `Search results for "${params.search}"`
                      : 'All Products'}
                </h2>
                <p className="text-zinc-500 mt-1">
                  {meta.total} products
                  {(params.min_price || params.max_price) && (
                    <span className="ml-2 text-blue-400">
                      (
                      {params.min_price && !params.max_price && `$${params.min_price}+`}
                      {!params.min_price && params.max_price && `Under $${params.max_price}`}
                      {params.min_price && params.max_price && `$${params.min_price} - $${params.max_price}`}
                      )
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Products */}
            {products.length > 0 ? (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-6">
                  {products.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>

                {/* Pagination */}
                {meta.last_page > 1 && (
                  <div className="flex justify-center gap-2 mt-12">
                    {meta.current_page > 1 && (
                      <Link
                        href={buildPaginationUrl(meta.current_page - 1)}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
                      >
                        Previous
                      </Link>
                    )}

                    <div className="flex items-center gap-2">
                      {Array.from({ length: meta.last_page }, (_, i) => i + 1)
                        .filter(page => {
                          const current = meta.current_page;
                          return page === 1 || page === meta.last_page || Math.abs(page - current) <= 2;
                        })
                        .map((page, idx, arr) => (
                          <span key={page}>
                            {idx > 0 && arr[idx - 1] !== page - 1 && (
                              <span className="px-2 text-zinc-500">...</span>
                            )}
                            <Link
                              href={buildPaginationUrl(page)}
                              className={`w-10 h-10 flex items-center justify-center rounded-lg transition-colors ${
                                page === meta.current_page
                                  ? 'bg-blue-600 text-white'
                                  : 'bg-zinc-800 hover:bg-zinc-700'
                              }`}
                            >
                              {page}
                            </Link>
                          </span>
                        ))}
                    </div>

                    {meta.current_page < meta.last_page && (
                      <Link
                        href={buildPaginationUrl(meta.current_page + 1)}
                        className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
                      >
                        Next
                      </Link>
                    )}
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20">
                <svg className="w-16 h-16 mx-auto text-zinc-700 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                </svg>
                <p className="text-zinc-500 text-lg">No products found</p>
                <Link href="/" className="text-blue-500 hover:text-blue-400 mt-2 inline-block">
                  View all products
                </Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
