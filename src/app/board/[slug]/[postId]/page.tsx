'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth, useClient } from '@/lib';
import type { BoardPost, BoardComment } from '@/types';

export default function PostDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, isAuthenticated } = useAuth();
  const client = useClient();

  const slug = params.slug as string;
  const postId = parseInt(params.postId as string);

  const [post, setPost] = useState<BoardPost | null>(null);
  const [comments, setComments] = useState<BoardComment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [commentContent, setCommentContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const postData = await client.boards.getPost(postId);
        setPost(postData);

        const commentsData = await client.boards.listComments(postId);
        setComments(commentsData);
      } catch (err: any) {
        setError(err.message || 'Failed to load post.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [client, postId]);

  const handleDelete = async () => {
    if (!confirm('Are you sure you want to delete?')) return;

    try {
      await client.boards.deletePost(postId);
      router.push(`/board/${slug}`);
    } catch (err: any) {
      alert(err.message || 'Failed to delete.');
    }
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setSubmitting(true);
    try {
      const newComment = await client.boards.createComment(postId, {
        content: commentContent,
      });
      setComments([...comments, newComment]);
      setCommentContent('');
    } catch (err: any) {
      alert(err.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCommentDelete = async (commentId: number) => {
    if (!confirm('Delete this comment?')) return;

    try {
      await client.boards.deleteComment(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete comment.');
    }
  };

  const handleEditStart = (comment: BoardComment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
  };

  const handleEditCancel = () => {
    setEditingCommentId(null);
    setEditContent('');
  };

  const handleCommentUpdate = async (commentId: number) => {
    if (!editContent.trim()) return;

    setUpdating(true);
    try {
      const updatedComment = await client.boards.updateComment(commentId, {
        content: editContent,
      });
      setComments(comments.map((c) =>
        c.id === commentId ? { ...c, content: updatedComment.content } : c
      ));
      setEditingCommentId(null);
      setEditContent('');
    } catch (err: any) {
      alert(err.message || 'Failed to update comment.');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p className="text-zinc-500 mb-6">{error || 'Post not found.'}</p>
          <Link href={`/board/${slug}`} className="btn-primary">
            Back to list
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
          <span className="text-zinc-300 truncate max-w-[150px]">{post.title}</span>
        </nav>

        {/* Post */}
        <article className="card p-6 mb-6">
          {/* Header */}
          <div className="border-b border-zinc-800 pb-4 mb-4">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  {post.is_notice && (
                    <span className="px-2 py-0.5 bg-blue-500 text-white text-xs rounded">Notice</span>
                  )}
                  {post.is_secret && (
                    <span className="px-2 py-0.5 bg-zinc-700 text-zinc-300 text-xs rounded">Secret</span>
                  )}
                </div>
                <h1 className="text-2xl font-bold">{post.title}</h1>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-4 text-sm text-zinc-400">
              <span>{post.author}</span>
              <span>{new Date(post.created_at).toLocaleDateString('en-US')}</span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
                {post.views}
              </span>
            </div>
          </div>

          {/* Content */}
          <div
            className="prose prose-invert prose-zinc max-w-none min-h-[200px]"
            dangerouslySetInnerHTML={{ __html: post.content || '' }}
          />

          {/* Actions */}
          {post.is_mine && (
            <div className="flex justify-end gap-2 mt-6 pt-4 border-t border-zinc-800">
              <Link
                href={`/board/${slug}/write?edit=${postId}`}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 rounded-lg text-sm transition-colors"
              >
                Edit
              </Link>
              <button
                onClick={handleDelete}
                className="px-4 py-2 bg-red-500/20 hover:bg-red-500/30 text-red-400 rounded-lg text-sm transition-colors"
              >
                Delete
              </button>
            </div>
          )}
        </article>

        {/* Comments */}
        <div className="card p-6">
          <h2 className="text-lg font-semibold mb-4">Comments ({comments.length})</h2>

          {/* Comment List */}
          {comments.length > 0 ? (
            <div className="space-y-4 mb-6">
              {comments.map((comment) => (
                <div key={comment.id} className="p-4 bg-zinc-800/50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="font-medium">{comment.author?.name || 'Anonymous'}</span>
                      <span className="text-zinc-500">
                        {new Date(comment.created_at).toLocaleDateString('en-US')}
                      </span>
                      {(comment as any).updated_at && (comment as any).updated_at !== comment.created_at && (
                        <span className="text-zinc-600 text-xs">(edited)</span>
                      )}
                    </div>
                    {(comment as any).is_mine && (
                      <div className="flex items-center gap-2">
                        {editingCommentId !== comment.id && (
                          <button
                            onClick={() => handleEditStart(comment)}
                            className="text-xs text-zinc-400 hover:text-blue-400"
                          >
                            Edit
                          </button>
                        )}
                        <button
                          onClick={() => handleCommentDelete(comment.id)}
                          className="text-xs text-red-400 hover:text-red-300"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Edit Mode */}
                  {editingCommentId === comment.id ? (
                    <div className="mt-2">
                      <textarea
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        className="input min-h-[80px] resize-none mb-2 text-sm"
                        disabled={updating}
                      />
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={handleEditCancel}
                          disabled={updating}
                          className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                        >
                          Cancel
                        </button>
                        <button
                          onClick={() => handleCommentUpdate(comment.id)}
                          disabled={updating || !editContent.trim()}
                          className="px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 rounded transition-colors disabled:opacity-50"
                        >
                          {updating ? 'Updating...' : 'Save'}
                        </button>
                      </div>
                    </div>
                  ) : (
                    <p className="text-zinc-300 whitespace-pre-wrap">{comment.content}</p>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <p className="text-zinc-500 mb-6">Be the first to comment.</p>
          )}

          {/* Comment Form */}
          {isAuthenticated ? (
            <form onSubmit={handleCommentSubmit}>
              <textarea
                value={commentContent}
                onChange={(e) => setCommentContent(e.target.value)}
                placeholder="Write a comment"
                className="input min-h-[100px] resize-none mb-3"
                required
              />
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-primary px-4 py-2 text-sm disabled:opacity-50"
                >
                  {submitting ? 'Posting...' : 'Post Comment'}
                </button>
              </div>
            </form>
          ) : (
            <div className="text-center py-4">
              <p className="text-zinc-500 mb-2">Please log in to comment.</p>
              <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
                Login
              </Link>
            </div>
          )}
        </div>

        {/* Back to list */}
        <div className="mt-6">
          <Link
            href={`/board/${slug}`}
            className="inline-flex items-center gap-2 text-zinc-400 hover:text-white transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
            </svg>
            Back to list
          </Link>
        </div>
      </div>
    </div>
  );
}
