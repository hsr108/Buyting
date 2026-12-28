import { Star } from 'lucide-react';

export default function Stars({ rating = 0, count = 0 }) {
  if (!count && !rating) return <p className="text-sm text-ink-soft">No reviews yet</p>;
  return (
    <p className="flex items-center gap-1 text-sm text-ink-soft">
      <Star size={16} className="fill-accent text-accent" aria-hidden="true" />
      <span className="font-semibold text-ink">{rating.toFixed(1)}</span>
      <span className="sr-only">out of 5,</span> ({count} {count === 1 ? 'review' : 'reviews'})
    </p>
  );
}
