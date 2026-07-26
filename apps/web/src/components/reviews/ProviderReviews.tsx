import { StarRating } from "@/components/reviews/StarRating";

export type ProviderReviewRow = {
  id: string;
  rating: number;
  comment: string;
  authorName: string;
  serviceTitle: string;
  createdAt: string;
};

type Props = {
  reviews: ProviderReviewRow[];
  ratingAvg: number;
  ratingCount: number;
};

export function ProviderReviews({ reviews, ratingAvg, ratingCount }: Props) {
  if (ratingCount === 0) {
    return (
      <section className="mt-8 border border-ink-900/10 bg-white/65 p-5">
        <h2 className="text-lg font-semibold text-ink-950">Customer reviews</h2>
        <p className="mt-2 text-sm text-ink-600">No reviews yet — be the first after a completed Bridge job.</p>
      </section>
    );
  }

  return (
    <section className="mt-8 border border-ink-900/10 bg-white/65 p-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-ink-950">Customer reviews</h2>
          <p className="mt-1 text-sm text-ink-700">
            <StarRating value={Math.round(ratingAvg)} readOnly size="sm" />{" "}
            <span className="ml-1 font-semibold">{ratingAvg.toFixed(1)}</span> · {ratingCount}{" "}
            {ratingCount === 1 ? "review" : "reviews"}
          </p>
        </div>
      </div>
      <ul className="mt-5 space-y-4">
        {reviews.map((review) => (
          <li key={review.id} className="border-t border-ink-900/8 pt-4 first:border-0 first:pt-0">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-medium text-ink-950">{review.authorName}</p>
              <StarRating value={review.rating} readOnly size="sm" />
            </div>
            <p className="mt-1 text-xs text-ink-600">
              {review.serviceTitle} ·{" "}
              {new Date(review.createdAt).toLocaleDateString("en-PK", { dateStyle: "medium" })}
            </p>
            <p className="mt-2 text-sm leading-relaxed text-ink-700">{review.comment}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
