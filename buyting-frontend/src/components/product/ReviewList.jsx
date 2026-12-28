import useApi from '../../hooks/useApi';
import formatDate from '../../utils/formatDate';

export default function ReviewList({ productId, form }) {
  const { data, loading, reload } = useApi('/user/reviews', { productId, limit: 20 });
  const reviews = data?.reviews || [];

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[2fr_1fr]">
      <ul className="card divide-y divide-line px-6">
        {!loading && reviews.length === 0 && <li className="py-8 text-ink-soft">No reviews yet. Yours can be the first.</li>}
        {reviews.map((review) => (
          <li key={review._id} className="space-y-1 py-5">
            <p className="flex flex-wrap items-center gap-x-3 font-semibold">
              {review.userId?.name || 'Customer'}
              <span className="text-sm font-normal text-ink-soft">{formatDate(review.createdAt)}</span>
            </p>
            <p className="text-sm font-semibold">{review.rating} out of 5</p>
            <p className="max-w-prose">{review.comment}</p>
          </li>
        ))}
      </ul>
      {form(reload)}
    </div>
  );
}
