'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useClient } from '@/lib';
import type { Board, BoardPost } from '@/types';

export default function WritePostPage() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { isAuthenticated, loading: authLoading } = useAuth();
  const client = useClient();

  const slug = params.slug as string;
  const editId = searchParams.get('edit');
  const isEditMode = !!editId;

  const [board, setBoard] = useState<Board | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    is_secret: false,
  });
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  // Load board info and existing post for edit mode
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Always fetch board to get ID
        const boardData = await client.boards.get(slug);
        setBoard(boardData);

        // Load post if editing
        if (isEditMode && editId) {
          const post = await client.boards.getPost(parseInt(editId));
          setFormData({
            title: post.title,
            content: post.content || '',
            is_secret: post.is_secret,
          });
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load data.');
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [client, slug, isEditMode, editId]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value, type } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (isEditMode && editId) {
        await client.boards.updatePost(parseInt(editId), {
          title: formData.title,
          content: formData.content,
          is_secret: formData.is_secret,
        });
        router.push(`/board/${slug}/${editId}`);
      } else {
        if (!board) {
          setError('Failed to load board info.');
          return;
        }
        const newPost = await client.boards.createPost({
          board_id: board.id,
          title: formData.title,
          content: formData.content,
          is_secret: formData.is_secret,
        });
        router.push(`/board/${slug}/${newPost.id}`);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to save post.');
    } finally {
      setSubmitting(false);
    }
  };

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-theme-primary border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-zinc-500 mb-6">Please log in to write a post.</p>
          <Link href="/auth/login" className="btn-primary">
            Login
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 text-sm text-zinc-500 mb-6">
          <Link href="/" className="hover:text-white transition-colors">Home</Link>
          <span>/</span>
          <Link href="/board" className="hover:text-white transition-colors">Board</Link>
          <span>/</span>
          <Link href={`/board/${slug}`} className="hover:text-white transition-colors">{slug}</Link>
          <span>/</span>
          <span className="text-zinc-300">{isEditMode ? 'Edit' : 'Write'}</span>
        </nav>

        {/* Header */}
        <h1 className="text-2xl md:text-3xl font-bold mb-6">
          {isEditMode ? 'Edit Post' : 'New Post'}
        </h1>

        {/* Form */}
        <form onSubmit={handleSubmit} className="card p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-500/20 border border-red-500/50 rounded-lg text-red-400">
              {error}
            </div>
          )}

          <div className="space-y-6">
            {/* Title */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Title *
              </label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                required
                className="input"
                placeholder="Enter title"
              />
            </div>

            {/* Content */}
            <div>
              <label className="block text-sm font-medium text-zinc-300 mb-2">
                Content *
              </label>
              <textarea
                name="content"
                value={formData.content}
                onChange={handleInputChange}
                required
                rows={15}
                className="input resize-none font-mono text-sm"
                placeholder="Enter content. HTML is supported."
              />
            </div>

            {/* Options */}
            <div className="flex items-center gap-6">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_secret"
                  checked={formData.is_secret}
                  onChange={handleInputChange}
                  className="w-4 h-4 rounded border-zinc-600 bg-zinc-800 text-blue-500 focus:ring-blue-500"
                />
                <span className="text-sm text-zinc-300">Secret</span>
              </label>
            </div>
          </div>

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-8 pt-6 border-t border-zinc-800">
            <Link
              href={`/board/${slug}`}
              className="px-6 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition-colors"
            >
              Cancel
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary px-6 py-2 disabled:opacity-50"
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Saving...
                </span>
              ) : isEditMode ? (
                'Save'
              ) : (
                'Submit'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
