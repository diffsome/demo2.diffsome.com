import { getClient } from '@/lib/server';
import { notFound } from 'next/navigation';
import Link from 'next/link';
import type { Board, BoardPost } from '@/types';

interface PageProps {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ page?: string }>;
}

export async function generateMetadata({ params }: PageProps) {
  const { slug } = await params;
  const client = getClient();

  try {
    const board = await client.boards.get(slug);
    return {
      title: `${board.name} - HOODIE`,
      description: board.description || `${board.name} Board`,
    };
  } catch {
    return {
      title: 'Board not found - HOODIE',
    };
  }
}

export default async function BoardPostsPage({ params, searchParams }: PageProps) {
  const { slug } = await params;
  const { page: pageParam } = await searchParams;
  const client = getClient();

  let board: Board | null = null;
  let posts: BoardPost[] = [];
  let meta: any = null;

  try {
    board = await client.boards.get(slug);
    const response = await client.boards.listPosts(slug, {
      page: parseInt(pageParam || '1'),
      per_page: 20,
    });
    posts = response.data;
    meta = response.meta;
  } catch {
    notFound();
  }

  if (!board) {
    notFound();
  }

  const page = parseInt(pageParam || '1');

  // Separate notices from regular posts
  const notices = posts.filter((p) => p.is_notice);
  const regularPosts = posts.filter((p) => !p.is_notice);

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/board" className="hover:text-white transition-colors">Board</Link>
          <span>/</span>
          <span className="text-zinc-300">{board.name}</span>
        </nav>

        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold">{board.name}</h1>
            {board.description && (
              <p className="text-zinc-400 mt-1">{board.description}</p>
            )}
          </div>
          <Link
            href={`/board/${slug}/write`}
            className="btn-primary px-4 py-2 text-sm"
          >
            Write
          </Link>
        </div>

        {/* Posts Table */}
        <div className="card overflow-hidden">
          <table className="w-full">
            <thead className="bg-zinc-800/50 border-b border-zinc-700">
              <tr>
                <th className="text-left px-4 py-3 text-sm font-medium text-zinc-400">Title</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-zinc-400 w-24 hidden sm:table-cell">Author</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-zinc-400 w-20 hidden sm:table-cell">Views</th>
                <th className="text-center px-4 py-3 text-sm font-medium text-zinc-400 w-28 hidden md:table-cell">Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800">
              {/* Notices */}
              {notices.map((post) => (
                <tr key={post.id} className="bg-blue-500/5 hover:bg-zinc-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/board/${slug}/${post.id}`} className="flex items-center gap-2">
                      <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded">Notice</span>
                      <span className="hover:text-blue-400 transition-colors line-clamp-1">
                        {post.title}
                      </span>
                      {post.is_secret && (
                        <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      )}
                    </Link>
                  </td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-400 hidden sm:table-cell">{post.author}</td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-400 hidden sm:table-cell">{post.views}</td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-500 hidden md:table-cell">
                    {new Date(post.created_at).toLocaleDateString('en-US')}
                  </td>
                </tr>
              ))}

              {/* Regular Posts */}
              {regularPosts.map((post) => (
                <tr key={post.id} className="hover:bg-zinc-800/50 transition-colors">
                  <td className="px-4 py-3">
                    <Link href={`/board/${slug}/${post.id}`} className="flex items-center gap-2">
                      <span className="hover:text-blue-400 transition-colors line-clamp-1">
                        {post.title}
                      </span>
                      {post.is_secret && (
                        <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      )}
                    </Link>
                  </td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-400 hidden sm:table-cell">{post.author}</td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-400 hidden sm:table-cell">{post.views}</td>
                  <td className="text-center px-4 py-3 text-sm text-zinc-500 hidden md:table-cell">
                    {new Date(post.created_at).toLocaleDateString('en-US')}
                  </td>
                </tr>
              ))}

              {posts.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-12 text-center text-zinc-500">
                    No posts yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {meta && meta.last_page > 1 && (
          <div className="mt-8 flex justify-center gap-2">
            {page > 1 && (
              <Link
                href={`/board/${slug}?page=${page - 1}`}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
              >
                Previous
              </Link>
            )}

            {Array.from({ length: Math.min(5, meta.last_page) }, (_, i) => {
              const pageNum = Math.max(1, Math.min(page - 2, meta.last_page - 4)) + i;
              if (pageNum > meta.last_page) return null;
              return (
                <Link
                  key={pageNum}
                  href={`/board/${slug}?page=${pageNum}`}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    pageNum === page
                      ? 'bg-blue-500 text-white'
                      : 'bg-zinc-800 hover:bg-zinc-700'
                  }`}
                >
                  {pageNum}
                </Link>
              );
            })}

            {page < meta.last_page && (
              <Link
                href={`/board/${slug}?page=${page + 1}`}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
              >
                Next
              </Link>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
