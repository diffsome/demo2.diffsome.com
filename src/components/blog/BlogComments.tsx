'use client';

import { useEffect, useState } from 'react';
import { useClient, useAuth } from '@/lib';
import Link from 'next/link';

interface Comment {
  id: number;
  content: string;
  author?: {
    name: string;
    is_member: boolean;
  };
  author_name?: string;
  is_mine?: boolean;
  created_at: string;
  updated_at?: string | null;
}

interface BlogCommentsProps {
  slug: string;
}

export default function BlogComments({ slug }: BlogCommentsProps) {
  const client = useClient();
  const { isAuthenticated } = useAuth();
  const [comments, setComments] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [commentContent, setCommentContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
  const [editContent, setEditContent] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchComments = async () => {
      try {
        const response = await client.comments.blogPost(slug);
        // SDK returns array directly (already extracted from data.data)
        const commentsArray = Array.isArray(response) ? response : (response?.data || []);
        setComments(commentsArray);
      } catch (err) {
        console.error('Failed to fetch comments:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComments();
  }, [client, slug]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    setSubmitting(true);
    try {
      const response: any = await client.comments.createBlogPost(slug, {
        content: commentContent,
      });
      // SDK returns data directly (already extracted from response.data)
      const newComment = response?.id ? response : response?.data;
      if (newComment) {
        setComments([...comments, newComment]);
        setCommentContent('');
      }
    } catch (err: any) {
      alert(err.message || 'Failed to post comment.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (commentId: number) => {
    if (!confirm('Are you sure you want to delete this comment?')) return;

    try {
            await client.comments.delete(commentId);
      setComments(comments.filter((c) => c.id !== commentId));
    } catch (err: any) {
      alert(err.message || 'Failed to delete comment.');
    }
  };

  const handleEditStart = (comment: Comment) => {
    setEditingCommentId(comment.id);
    setEditContent(comment.content);
  };

  const handleEditCancel = () => {
    setEditingCommentId(null);
    setEditContent('');
  };

  const handleUpdate = async (commentId: number) => {
    if (!editContent.trim()) return;

    setUpdating(true);
    try {
      const response: any = await client.comments.update(commentId, {
        content: editContent,
      });
      // SDK returns data directly (already extracted from response.data)
      const updatedContent = response?.content ?? response?.data?.content ?? editContent;
      setComments(comments.map((c) =>
        c.id === commentId ? { ...c, content: updatedContent } : c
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
      <div className="mt-12 pt-6 border-t border-zinc-800">
        <h2 className="text-xl font-semibold mb-4">Comments</h2>
        <div className="flex justify-center py-8">
          <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="mt-12 pt-6 border-t border-zinc-800">
      <h2 className="text-xl font-semibold mb-6">Comments ({comments.length})</h2>

      {/* Comment List */}
      {comments.length > 0 ? (
        <div className="space-y-4 mb-6">
          {comments.map((comment) => (
            <div key={comment.id} className="p-4 bg-zinc-800/50 rounded-lg">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium">
                    {comment.author?.name || comment.author_name || 'Anonymous'}
                  </span>
                  <span className="text-zinc-500">
                    {new Date(comment.created_at).toLocaleDateString('en-US')}
                  </span>
                  {comment.updated_at && comment.updated_at !== comment.created_at && (
                    <span className="text-zinc-600 text-xs">(edited)</span>
                  )}
                </div>
                {comment.is_mine && (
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
                      onClick={() => handleDelete(comment.id)}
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
                    className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500 resize-none text-sm"
                    rows={3}
                    disabled={updating}
                  />
                  <div className="flex justify-end gap-2 mt-2">
                    <button
                      onClick={handleEditCancel}
                      disabled={updating}
                      className="px-3 py-1.5 text-xs text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={() => handleUpdate(comment.id)}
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
        <form onSubmit={handleSubmit}>
          <textarea
            value={commentContent}
            onChange={(e) => setCommentContent(e.target.value)}
            placeholder="Write a comment..."
            className="w-full px-4 py-3 bg-zinc-800 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
            rows={4}
            required
          />
          <div className="flex justify-end mt-3">
            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
            >
              {submitting ? 'Posting...' : 'Post Comment'}
            </button>
          </div>
        </form>
      ) : (
        <div className="text-center py-4 bg-zinc-800/30 rounded-lg">
          <p className="text-zinc-500 mb-2">Please log in to leave a comment.</p>
          <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
            Login
          </Link>
        </div>
      )}
    </div>
  );
}
