import { getClient } from '@/lib/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import type { BlogPost } from '@/types';
import BlogComments from '@/components/blog/BlogComments';
import RichContentWrapper from '@/components/blog/RichContentWrapper';

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  try {
    const post = await client.blog.get(slug);
    return {
      title: `${post.title} - HOODIE Blog`,
      description: post.excerpt?.slice(0, 160),
      openGraph: {
        images: post.featured_image ? [post.featured_image] : [],
      },
    };
  } catch {
    return {
      title: 'Post not found - HOODIE',
    };
  }
}

export default async function BlogPostPage({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  let post: BlogPost | null = null;

  try {
    post = await client.blog.get(slug);
  } catch {
    notFound();
  }

  if (!post) {
    notFound();
  }

  return (
    <div className="min-h-screen">
      <article className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-8">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/blog" className="hover:text-white transition-colors">Blog</Link>
          <span>/</span>
          <span className="text-zinc-300 truncate max-w-[200px]">{post.title}</span>
        </nav>

        {/* Header */}
        <header className="mb-8">
          {post.category && (
            <Link
              href={`/blog?category=${post.category}`}
              className="inline-block px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-sm mb-4 hover:bg-blue-500/30 transition-colors"
            >
              {post.category}
            </Link>
          )}

          <h1 className="text-3xl md:text-4xl font-bold mb-4">{post.title}</h1>

          <div className="flex items-center gap-4 text-sm text-zinc-400">
            <span>{post.author}</span>
            <span className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
              </svg>
              {post.views}
            </span>
          </div>
        </header>

        {/* Featured Image */}
        {post.featured_image && (
          <div className="aspect-video bg-zinc-800 relative rounded-lg overflow-hidden mb-8">
            <Image
              src={post.featured_image}
              alt={post.title}
              fill
              className="object-cover"
              sizes="(max-width: 896px) 100vw, 896px"
              priority
            />
          </div>
        )}

        {/* Content */}
        <RichContentWrapper
          html={(post as any).content || ''}
          prose
          proseVariant="invert"
          className="max-w-none prose-headings:text-white prose-a:text-blue-400 prose-img:rounded-lg"
        />

        {/* Tags */}
        {post.tags && post.tags.length > 0 && (
          <div className="mt-12 pt-6 border-t border-zinc-800">
            <h3 className="text-sm font-medium text-zinc-400 mb-3">Tags</h3>
            <div className="flex flex-wrap gap-2">
              {post.tags.map((tag) => (
                <Link
                  key={tag}
                  href={`/blog?tag=${tag}`}
                  className="px-3 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-sm rounded-full transition-colors"
                >
                  #{tag}
                </Link>
              ))}
            </div>
          </div>
        )}

        {/* Comments */}
        <BlogComments slug={slug} />

        {/* Navigation */}
        <div className="mt-12 pt-6 border-t border-zinc-800">
          <Link
            href="/blog"
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to Blog
          </Link>
        </div>
      </article>
    </div>
  );
}
