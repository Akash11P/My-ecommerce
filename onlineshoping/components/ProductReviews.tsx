'use client';

import React, { useState, useEffect } from 'react';
import { Star, ThumbsUp, CheckCircle2, MessageSquare, Plus, X, Loader2 } from 'lucide-react';
import { Review } from '@/app/api/reviews/route';

interface ProductReviewsProps {
  productId: string;
  productName: string;
}

export default function ProductReviews({ productId, productName }: ProductReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [averageRating, setAverageRating] = useState<number>(4.6);
  const [totalReviews, setTotalReviews] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [userRating, setUserRating] = useState<number>(5);
  const [userName, setUserName] = useState<string>('');
  const [reviewTitle, setReviewTitle] = useState<string>('');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submitSuccess, setSubmitSuccess] = useState<boolean>(false);

  useEffect(() => {
    fetchReviews();
  }, [productId]);

  const fetchReviews = async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/reviews?product_id=${encodeURIComponent(productId)}`);
      const json = await res.json();
      if (res.ok && json.success) {
        setReviews(json.reviews || []);
        setAverageRating(json.averageRating || 4.6);
        setTotalReviews(json.totalReviews || json.reviews?.length || 0);
      }
    } catch (err) {
      console.error('Error fetching reviews:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    try {
      setSubmitting(true);
      const res = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          product_id: productId,
          user_name: userName || 'Customer',
          rating: userRating,
          title: reviewTitle || 'Customer Rating & Review',
          comment: reviewComment,
        }),
      });

      const json = await res.json();
      if (res.ok && json.success) {
        setSubmitSuccess(true);
        await fetchReviews();
        setTimeout(() => {
          setIsModalOpen(false);
          setSubmitSuccess(false);
          setReviewComment('');
          setReviewTitle('');
        }, 1500);
      }
    } catch (err) {
      console.error('Failed to submit review:', err);
    } finally {
      setSubmitting(false);
    }
  };

  // Calculate rating counts
  const starCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(r.rating) === star).length;
    const percentage = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
    return { star, count, percentage };
  });

  return (
    <div className="mt-12 rounded-2xl border border-border bg-card p-6 sm:p-8 shadow-sm text-card-foreground space-y-8">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-border pb-6">
        <div>
          <h2 className="text-xl font-extrabold text-foreground flex items-center gap-2">
            <MessageSquare className="h-5 w-5 text-primary" />
            Ratings & Customer Reviews
          </h2>
          <p className="text-xs text-muted-foreground mt-1">
            Real feedback from verified buyers of {productName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-foreground shadow-sm hover:bg-primary-hover transition-colors self-start sm:self-auto min-h-[44px]"
        >
          <Plus className="h-4 w-4" />
          <span>Write a Review</span>
        </button>
      </div>

      {/* Flipkart-Style Rating Overview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-center bg-muted/30 p-6 rounded-2xl border border-border">
        {/* Left: Score Box */}
        <div className="flex flex-col items-center justify-center text-center border-b md:border-b-0 md:border-r border-border pb-6 md:pb-0 md:pr-6">
          <div className="flex items-baseline gap-1">
            <span className="text-5xl font-black text-foreground">{averageRating}</span>
            <span className="text-lg font-bold text-muted-foreground">/ 5</span>
          </div>
          <div className="flex items-center gap-1 my-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <Star
                key={s}
                className={`h-5 w-5 ${
                  s <= Math.round(averageRating)
                    ? 'fill-amber-400 text-amber-400'
                    : 'fill-muted text-muted-foreground/40'
                }`}
              />
            ))}
          </div>
          <p className="text-xs font-semibold text-muted-foreground">
            Based on {totalReviews} ratings & reviews
          </p>
        </div>

        {/* Center: Rating Distribution Bars */}
        <div className="md:col-span-2 space-y-2.5">
          {starCounts.map(({ star, percentage }) => (
            <div key={star} className="flex items-center gap-3 text-xs">
              <span className="w-8 font-bold text-foreground flex items-center gap-0.5">
                {star} <Star className="h-3 w-3 fill-muted-foreground text-muted-foreground" />
              </span>
              <div className="flex-1 h-2.5 rounded-full bg-muted overflow-hidden">
                <div
                  className={`h-full rounded-full ${
                    star >= 4
                      ? 'bg-emerald-500'
                      : star === 3
                      ? 'bg-amber-500'
                      : 'bg-rose-500'
                  }`}
                  style={{ width: `${percentage}%` }}
                />
              </div>
              <span className="w-10 text-right font-medium text-muted-foreground">
                {percentage}%
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Reviews List */}
      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
        </div>
      ) : reviews.length === 0 ? (
        <p className="text-center py-8 text-sm text-muted-foreground">
          No reviews yet. Be the first to review this product!
        </p>
      ) : (
        <div className="divide-y divide-border space-y-6 pt-2">
          {reviews.map((rev) => (
            <div key={rev.id} className="pt-6 first:pt-0 space-y-2.5">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded bg-emerald-600 px-2 py-0.5 text-xs font-bold text-white">
                    <span>{rev.rating}</span>
                    <Star className="h-3 w-3 fill-white text-white" />
                  </span>
                  <h4 className="text-sm font-bold text-foreground">{rev.title}</h4>
                </div>
                <span className="text-xs text-muted-foreground">
                  {new Date(rev.created_at).toLocaleDateString()}
                </span>
              </div>

              <p className="text-sm text-foreground/90 leading-relaxed">{rev.comment}</p>

              <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
                <div className="flex items-center gap-2 font-medium">
                  <span className="font-semibold text-foreground">{rev.user_name}</span>
                  {rev.verified_purchase && (
                    <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold text-[11px]">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Verified Buyer
                    </span>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Write a Review Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4">
          <div className="w-full max-w-lg rounded-2xl border border-border bg-card p-6 shadow-2xl space-y-5 text-card-foreground animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between border-b border-border pb-3">
              <h3 className="text-lg font-bold text-foreground">Write a Customer Review</h3>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {submitSuccess ? (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-2">
                <CheckCircle2 className="h-12 w-12 text-emerald-500" />
                <h4 className="text-base font-bold text-foreground">Review Submitted!</h4>
                <p className="text-xs text-muted-foreground">Thank you for sharing your feedback.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmitReview} className="space-y-4">
                {/* Rating selection */}
                <div>
                  <label className="block text-xs font-bold text-foreground uppercase tracking-wider mb-1.5">
                    Select Your Rating
                  </label>
                  <div className="flex items-center gap-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setUserRating(star)}
                        className="p-1 focus:outline-none transition-transform hover:scale-110"
                      >
                        <Star
                          className={`h-7 w-7 ${
                            star <= userRating
                              ? 'fill-amber-400 text-amber-400'
                              : 'fill-muted text-muted-foreground/30'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                {/* Name */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. John Doe"
                    value={userName}
                    onChange={(e) => setUserName(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Title */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Review Headline
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Excellent quality and fast shipping!"
                    value={reviewTitle}
                    onChange={(e) => setReviewTitle(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none"
                  />
                </div>

                {/* Comment */}
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Your Detailed Feedback *
                  </label>
                  <textarea
                    required
                    rows={4}
                    placeholder="Write your honest review here..."
                    value={reviewComment}
                    onChange={(e) => setReviewComment(e.target.value)}
                    className="w-full rounded-xl border border-border bg-background px-3.5 py-2 text-sm text-foreground focus:border-primary focus:outline-none resize-none"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="rounded-xl border border-border px-4 py-2 text-sm font-semibold text-foreground hover:bg-muted"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting || !reviewComment.trim()}
                    className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2 text-sm font-bold text-primary-foreground hover:bg-primary-hover disabled:opacity-50"
                  >
                    {submitting && <Loader2 className="h-4 w-4 animate-spin" />}
                    <span>Submit Review</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
