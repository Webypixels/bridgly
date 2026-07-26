"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { inputClass } from "@/components/admin/AdminUi";
import { StarRating } from "@/components/reviews/StarRating";

type ExistingReview = {
  rating: number;
  comment: string;
  authorName: string;
  createdAt: string;
};

type Props = {
  bookingId: string;
  providerName: string;
  existingReview?: ExistingReview | null;
};

export function ReviewForm({ bookingId, providerName, existingReview }: Props) {
  const router = useRouter();
  const [rating, setRating] = useState(existingReview?.rating ?? 0);
  const [comment, setComment] = useState(existingReview?.comment ?? "");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitted, setSubmitted] = useState(Boolean(existingReview));

  if (existingReview || submitted) {
    return (
      <div className="mt-4 rounded-lg border border-emerald-200/80 bg-emerald-50/60 p-4">
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-emerald-800">
          Your review
        </p>
        <div className="mt-2">
          <StarRating value={existingReview?.rating ?? rating} readOnly size="sm" />
        </div>
        <p className="mt-2 text-sm text-ink-800">{existingReview?.comment ?? comment}</p>
        {existingReview ? (
          <p className="mt-1 text-xs text-ink-600">
            {new Date(existingReview.createdAt).toLocaleDateString("en-PK", { dateStyle: "medium" })}
          </p>
        ) : null}
      </div>
    );
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (rating < 1) {
      setError("Please select a star rating.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(`/api/bookings/${bookingId}/review`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, comment }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Review failed");
      setSubmitted(true);
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Review failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 rounded-lg border border-brass-500/25 bg-brass-100/20 p-4">
      <p className="text-sm font-semibold text-ink-950">Rate {providerName}</p>
      <p className="mt-1 text-xs text-ink-600">How was your Bridge job? Your rating helps other customers.</p>
      <div className="mt-3">
        <StarRating value={rating} onChange={setRating} />
      </div>
      <label className="mt-3 block text-sm text-ink-700">
        Comment
        <textarea
          required
          minLength={3}
          rows={3}
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="What went well? Anything we should know?"
          className={`${inputClass} mt-1.5`}
        />
      </label>
      <button
        type="submit"
        disabled={loading || rating < 1}
        className="mt-3 rounded-lg bg-ink-900 px-4 py-2 text-sm font-semibold text-mist-50 disabled:opacity-60"
      >
        {loading ? "Submitting…" : "Submit review"}
      </button>
      {error ? <p className="mt-2 text-sm text-clay-600">{error}</p> : null}
    </form>
  );
}
