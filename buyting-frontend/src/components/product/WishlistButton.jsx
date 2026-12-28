import { Heart } from 'lucide-react';
import useBag from '../../context/useBag';
import showToast from '../../utils/showToast';

export default function WishlistButton({ product, className = '' }) {
  const { isInWishlist, toggleWishlist } = useBag();
  const isSaved = isInWishlist(product._id);

  const toggle = async () => {
    const result = await toggleWishlist(product._id);
    if (result.success) showToast(isSaved ? 'Removed from your wishlist.' : 'Saved to your wishlist.');
    else showToast(result.error, 'bad');
  };

  return (
    <button type="button" className={`icon-btn ${className}`} aria-pressed={isSaved} aria-label={`Save ${product.name} to wishlist`} onClick={toggle}>
      <Heart size={20} className={isSaved ? 'fill-bad text-bad' : ''} />
    </button>
  );
}
