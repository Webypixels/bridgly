"use client";

type Props = {
  value: number;
  onChange?: (rating: number) => void;
  size?: "sm" | "md";
  readOnly?: boolean;
};

export function StarRating({ value, onChange, size = "md", readOnly = false }: Props) {
  const sizeClass = size === "sm" ? "text-lg" : "text-2xl";

  return (
    <div className="inline-flex items-center gap-0.5" role={readOnly ? "img" : "group"} aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= value;
        if (readOnly || !onChange) {
          return (
            <span
              key={star}
              className={`${sizeClass} ${filled ? "text-brass-500" : "text-ink-900/15"}`}
              aria-hidden
            >
              ★
            </span>
          );
        }
        return (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className={`${sizeClass} transition hover:scale-110 ${
              filled ? "text-brass-500" : "text-ink-900/20 hover:text-brass-400"
            }`}
            aria-label={`Rate ${star} stars`}
          >
            ★
          </button>
        );
      })}
    </div>
  );
}
