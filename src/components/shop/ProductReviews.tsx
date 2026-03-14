'use client';

import { useEffect, useState } from 'react';
import { useClient, useAuth } from '@/lib';
import Link from 'next/link';
import Image from 'next/image';

interface ProductReview {
  id: number;
  rating: number;
  title?: string;
  content: string;
  images?: string[];
  is_verified_purchase: boolean;
  helpful_count: number;
  author?: {
    id: number;
    name: string;
  };
  is_mine?: boolean;
  admin_reply?: string;
  admin_replied_at?: string;
  created_at: string;
  updated_at: string;
}

interface ReviewStats {
  average_rating: number;
  total_count: number;
  rating_counts: {
    5: number;
    4: number;
    3: number;
    2: number;
    1: number;
  };
}

interface ProductReviewsProps {
  productSlug: string;
}

function StarRating({ rating, size = 'md', interactive = false, onChange }: {
  rating: number;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  onChange?: (rating: number) => void;
}) {
  const sizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type={interactive ? 'button' : undefined}
          onClick={interactive && onChange ? () => onChange(star) : undefined}
          className={interactive ? 'cursor-pointer' : 'cursor-default'}
          disabled={!interactive}
        >
          <svg
            className={`${sizeClasses[size]} ${
              star <= rating ? 'text-yellow-400' : 'text-zinc-600'
            }`}
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
        </button>
      ))}
    </div>
  );
}

function RatingBar({ count, total, rating }: { count: number; total: number; rating: number }) {
  const percentage = total > 0 ? (count / total) * 100 : 0;

  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-8 text-zinc-400">{rating}★</span>
      <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
        <div
          className="h-full bg-yellow-400 rounded-full"
          style={{ width: `${percentage}%` }}
        />
      </div>
      <span className="w-8 text-zinc-500 text-right">{count}</span>
    </div>
  );
}

export default function ProductReviews({ productSlug }: ProductReviewsProps) {
  const client = useClient();
  const { isAuthenticated } = useAuth();
  const [reviews, setReviews] = useState<ProductReview[]>([]);
  const [stats, setStats] = useState<ReviewStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [canReview, setCanReview] = useState(false);
  const [canReviewReason, setCanReviewReason] = useState<string | null>(null);

  // Form state
  const [showForm, setShowForm] = useState(false);
  const [formRating, setFormRating] = useState(5);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit state
  const [editingReviewId, setEditingReviewId] = useState<number | null>(null);
  const [editRating, setEditRating] = useState(5);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {

        // Fetch reviews
        const reviewsResponse = await client.shop.getProductReviews(productSlug);
        setReviews(reviewsResponse.data || []);
        setStats(reviewsResponse.stats || null);

        // Check if user can review
        if (isAuthenticated) {
          try {
            const canReviewResponse = await client.shop.canReviewProduct(productSlug);
            setCanReview(canReviewResponse.can_review);
            setCanReviewReason(canReviewResponse.reason || null);
          } catch {
            setCanReview(false);
          }
        }
      } catch (err) {
        console.error('Failed to fetch reviews:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [productSlug, isAuthenticated]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formContent.trim()) return;

    setSubmitting(true);
    try {
            const newReview = await client.shop.createReview(productSlug, {
        rating: formRating,
        title: formTitle || undefined,
        content: formContent,
      });

      setReviews([newReview, ...reviews]);
      setFormRating(5);
      setFormTitle('');
      setFormContent('');
      setShowForm(false);
      setCanReview(false);
      setCanReviewReason('already_reviewed');

      // Update stats
      if (stats) {
        const newTotalCount = stats.total_count + 1;
        const newRatingCounts = { ...stats.rating_counts };
        newRatingCounts[formRating as keyof typeof newRatingCounts]++;
        const newAverage = ((stats.average_rating * stats.total_count) + formRating) / newTotalCount;
        setStats({
          ...stats,
          total_count: newTotalCount,
          average_rating: newAverage,
          rating_counts: newRatingCounts,
        });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to post review.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (reviewId: number) => {
    if (!confirm('Are you sure you want to delete this review?')) return;

    try {
            await client.shop.deleteReview(reviewId);

      const deletedReview = reviews.find(r => r.id === reviewId);
      setReviews(reviews.filter((r) => r.id !== reviewId));
      setCanReview(true);
      setCanReviewReason(null);

      // Update stats
      if (stats && deletedReview) {
        const newTotalCount = stats.total_count - 1;
        const newRatingCounts = { ...stats.rating_counts };
        newRatingCounts[deletedReview.rating as keyof typeof newRatingCounts]--;
        const newAverage = newTotalCount > 0
          ? ((stats.average_rating * stats.total_count) - deletedReview.rating) / newTotalCount
          : 0;
        setStats({
          ...stats,
          total_count: newTotalCount,
          average_rating: newAverage,
          rating_counts: newRatingCounts,
        });
      }
    } catch (err: any) {
      alert(err.message || 'Failed to delete review.');
    }
  };

  const handleEditStart = (review: ProductReview) => {
    setEditingReviewId(review.id);
    setEditRating(review.rating);
    setEditTitle(review.title || '');
    setEditContent(review.content);
  };

  const handleEditCancel = () => {
    setEditingReviewId(null);
    setEditRating(5);
    setEditTitle('');
    setEditContent('');
  };

  const handleUpdate = async (reviewId: number) => {
    if (!editContent.trim()) return;

    setUpdating(true);
    try {
            const updatedReview = await client.shop.updateReview(reviewId, {
        rating: editRating,
        title: editTitle || undefined,
        content: editContent,
      });

      setReviews(reviews.map((r) =>
        r.id === reviewId ? updatedReview : r
      ));
      setEditingReviewId(null);
      setEditRating(5);
      setEditTitle('');
      setEditContent('');
    } catch (err: any) {
      alert(err.message || 'Failed to update review.');
    } finally {
      setUpdating(false);
    }
  };

  const handleHelpful = async (reviewId: number) => {
    try {
            const result = await client.shop.markReviewHelpful(reviewId);
      setReviews(reviews.map((r) =>
        r.id === reviewId ? { ...r, helpful_count: result.helpful_count } : r
      ));
    } catch (err: any) {
      alert(err.message || 'Failed to process.');
    }
  };

  const getCanReviewMessage = () => {
    switch (canReviewReason) {
      case 'already_reviewed':
        return 'You have already written a review.';
      case 'not_purchased':
        return 'Only customers who purchased this product can write a review.';
      case 'not_logged_in':
        return 'Please log in.';
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <section className="py-12 border-t border-zinc-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <h2 className="text-2xl font-bold mb-8">Product Reviews</h2>
          <div className="flex justify-center py-8">
            <div className="animate-spin w-8 h-8 border-2 border-blue-500 border-t-transparent rounded-full" />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="py-12 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <h2 className="text-2xl font-bold mb-8">Product Reviews</h2>

        {/* Stats */}
        {stats && stats.total_count > 0 && (
          <div className="grid md:grid-cols-2 gap-8 mb-8 p-6 bg-zinc-900/50 rounded-xl">
            <div className="text-center md:text-left">
              <div className="text-5xl font-bold text-white mb-2">
                {stats.average_rating.toFixed(1)}
              </div>
              <StarRating rating={Math.round(stats.average_rating)} size="lg" />
              <p className="text-zinc-400 mt-2">{stats.total_count} reviews</p>
            </div>
            <div className="space-y-2">
              {[5, 4, 3, 2, 1].map((rating) => (
                <RatingBar
                  key={rating}
                  rating={rating}
                  count={stats.rating_counts[rating as keyof typeof stats.rating_counts]}
                  total={stats.total_count}
                />
              ))}
            </div>
          </div>
        )}

        {/* Write Review Button */}
        {isAuthenticated ? (
          canReview ? (
            !showForm && (
              <button
                onClick={() => setShowForm(true)}
                className="mb-8 px-6 py-3 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
              >
                Write a Review
              </button>
            )
          ) : (
            <p className="mb-8 text-zinc-500">{getCanReviewMessage()}</p>
          )
        ) : (
          <div className="mb-8">
            <p className="text-zinc-500">
              Please{' '}
              <Link href="/auth/login" className="text-blue-400 hover:text-blue-300">
                log in
              </Link>
              {' '}to write a review.
            </p>
          </div>
        )}

        {/* Review Form */}
        {showForm && (
          <form onSubmit={handleSubmit} className="mb-8 p-6 bg-zinc-800/50 rounded-xl">
            <h3 className="text-lg font-semibold mb-4">Write a Review</h3>

            <div className="mb-4">
              <label className="block text-sm text-zinc-400 mb-2">Rating</label>
              <StarRating
                rating={formRating}
                size="lg"
                interactive
                onChange={setFormRating}
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm text-zinc-400 mb-2">Title (optional)</label>
              <input
                type="text"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500"
                placeholder="Review title"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm text-zinc-400 mb-2">Content</label>
              <textarea
                value={formContent}
                onChange={(e) => setFormContent(e.target.value)}
                className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                rows={4}
                placeholder="Write your honest review about this product."
                required
              />
            </div>

            <div className="flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 text-zinc-400 hover:text-white transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
              >
                {submitting ? 'Posting...' : 'Submit Review'}
              </button>
            </div>
          </form>
        )}

        {/* Reviews List */}
        {reviews.length > 0 ? (
          <div className="space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="p-6 bg-zinc-800/30 rounded-xl">
                {editingReviewId === review.id ? (
                  // Edit Mode
                  <div>
                    <div className="mb-4">
                      <label className="block text-sm text-zinc-400 mb-2">Rating</label>
                      <StarRating
                        rating={editRating}
                        size="lg"
                        interactive
                        onChange={setEditRating}
                      />
                    </div>
                    <div className="mb-4">
                      <input
                        type="text"
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500"
                        placeholder="Review title"
                      />
                    </div>
                    <textarea
                      value={editContent}
                      onChange={(e) => setEditContent(e.target.value)}
                      className="w-full px-4 py-3 bg-zinc-900 border border-zinc-700 rounded-lg focus:outline-none focus:border-blue-500 resize-none"
                      rows={4}
                      disabled={updating}
                    />
                    <div className="flex justify-end gap-2 mt-4">
                      <button
                        onClick={handleEditCancel}
                        disabled={updating}
                        className="px-4 py-2 text-zinc-400 hover:text-white transition-colors disabled:opacity-50"
                      >
                        Cancel
                      </button>
                      <button
                        onClick={() => handleUpdate(review.id)}
                        disabled={updating || !editContent.trim()}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50"
                      >
                        {updating ? 'Updating...' : 'Save'}
                      </button>
                    </div>
                  </div>
                ) : (
                  // View Mode
                  <>
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <StarRating rating={review.rating} size="sm" />
                          {review.is_verified_purchase && (
                            <span className="px-2 py-0.5 bg-green-500/20 text-green-400 text-xs rounded">
                              Verified Purchase
                            </span>
                          )}
                        </div>
                        <div className="flex items-center gap-2 text-sm text-zinc-400">
                          <span className="font-medium text-zinc-300">
                            {review.author?.name || 'Anonymous'}
                          </span>
                          <span>·</span>
                          <span>{new Date(review.created_at).toLocaleDateString('en-US')}</span>
                          {review.updated_at !== review.created_at && (
                            <span className="text-zinc-600">(edited)</span>
                          )}
                        </div>
                      </div>
                      {(review as any).is_mine && (
                        <div className="flex items-center gap-2">
                          <button
                            onClick={() => handleEditStart(review)}
                            className="text-xs text-zinc-400 hover:text-blue-400"
                          >
                            Edit
                          </button>
                          <button
                            onClick={() => handleDelete(review.id)}
                            className="text-xs text-red-400 hover:text-red-300"
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </div>

                    {review.title && (
                      <h4 className="font-semibold mb-2">{review.title}</h4>
                    )}
                    <p className="text-zinc-300 whitespace-pre-wrap mb-4">{review.content}</p>

                    {/* Review Images */}
                    {review.images && review.images.length > 0 && (
                      <div className="flex gap-2 mb-4">
                        {review.images.map((image, idx) => (
                          <div key={idx} className="w-20 h-20 relative rounded-lg overflow-hidden">
                            <Image
                              src={image}
                              alt={`Review image ${idx + 1}`}
                              fill
                              className="object-cover"
                            />
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Admin Reply */}
                    {review.admin_reply && (
                      <div className="mt-4 p-4 bg-zinc-900/50 rounded-lg border-l-2 border-blue-500">
                        <div className="text-sm text-blue-400 mb-1">Seller Reply</div>
                        <p className="text-zinc-300 text-sm">{review.admin_reply}</p>
                        {review.admin_replied_at && (
                          <div className="text-xs text-zinc-500 mt-2">
                            {new Date(review.admin_replied_at).toLocaleDateString('en-US')}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Helpful Button */}
                    <div className="flex items-center gap-4 mt-4 pt-4 border-t border-zinc-700/50">
                      <button
                        onClick={() => handleHelpful(review.id)}
                        className="flex items-center gap-2 text-sm text-zinc-400 hover:text-white transition-colors"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 011.789 2.894l-3.5 7A2 2 0 0115.263 21h-4.017c-.163 0-.326-.02-.485-.06L7 20m7-10V5a2 2 0 00-2-2h-.095c-.5 0-.905.405-.905.905 0 .714-.211 1.412-.608 2.006L7 11v9m7-10h-2M7 20H5a2 2 0 01-2-2v-6a2 2 0 012-2h2.5" />
                        </svg>
                        Helpful ({review.helpful_count})
                      </button>
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-zinc-500">
            <svg className="w-12 h-12 mx-auto mb-4 text-zinc-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <p>No reviews yet.</p>
            <p className="text-sm mt-1">Be the first to write a review!</p>
          </div>
        )}
      </div>
    </section>
  );
}
