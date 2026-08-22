import { Star } from "lucide-react";

export function RatingStars({
  rating,
  className = "size-4",
}: {
  rating: number;
  className?: string;
}) {
  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`التقييم ${rating} من 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <Star
          key={i}
          className={`${className} ${
            i <= Math.round(rating)
              ? "fill-saffron text-saffron"
              : "fill-black/10 text-black/10"
          }`}
          strokeWidth={1}
        />
      ))}
    </span>
  );
}
