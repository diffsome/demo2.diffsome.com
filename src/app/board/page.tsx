import { getClient } from '@/lib/server';
import Link from 'next/link';
import type { Board } from '@/types';

export const metadata = {
  title: 'Board - HOODIE',
  description: 'HOODIE Community Board',
};

// Force dynamic rendering to always fetch fresh board data
export const dynamic = 'force-dynamic';

export default async function BoardListPage() {
  const client = getClient();

  const response = await client.boards.list();
  const boards = response.data;

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl md:text-4xl font-bold mb-4">Board</h1>
          <p className="text-zinc-400">Connect with others on various topics.</p>
        </div>

        {/* Board List */}
        {boards.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-zinc-500">No boards available.</p>
          </div>
        ) : (
          <div className="space-y-4">
            {boards.map((board: Board) => (
              <Link
                key={board.id}
                href={`/board/${board.slug}`}
                className="block card p-6 hover:border-zinc-600 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-1">{board.name}</h2>
                    {board.description && (
                      <p className="text-sm text-zinc-400">{board.description}</p>
                    )}
                  </div>
                  <svg className="w-5 h-5 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
