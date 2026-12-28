import { Star } from 'lucide-react';

export default function RatingStars({ rating = 0, numReviews, size = 'sm' }) {
  const starSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';
  const rounded = Math.round(Number(rating) || 0);

  return (
    <div className="inline-flex items-center gap-1.5" aria-label={`Rated ${rating} out of 5`}>
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((index) => (
          <Star
            key={index}
            className={`${starSize} ${
              index <= rounded ? 'fill-amber-400 text-amber-400' : 'fill-neutral-200 text-neutral-200'
            }`}
          />
        ))}
      </div>
      <span className="text-xs font-medium text-neutral-600">
        {Number(rating).toFixed(1)}
        {typeof numReviews === 'number' ? ` (${numReviews})` : ''}
      </span>
    </div>
  );
}
