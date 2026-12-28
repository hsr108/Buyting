import { Link } from 'react-router-dom';
import ReviewForm from './ReviewForm';
import ReviewList from './ReviewList';
import useAuth from '../../context/useAuth';

export default function ReviewSection({ productId }) {
  const { user } = useAuth();

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">Reviews</h2>
      {user ? (
        <ReviewList productId={productId} form={(reload) => <ReviewForm productId={productId} onSaved={reload} />} />
      ) : (
        <p className="text-ink-soft">
          <Link to="/auth" state={{ from: `/products/${productId}` }} className="link">
            Log in
          </Link>{' '}
          to read and write reviews.
        </p>
      )}
    </section>
  );
}
