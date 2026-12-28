import { Heart } from 'lucide-react';
import ProductGrid from '../product/ProductGrid';
import EmptyState from '../ui/EmptyState';
import Spinner from '../ui/Spinner';
import useBag from '../../context/useBag';

export default function WishlistPanel() {
  const { wishlist, loading } = useBag();

  if (loading) return <Spinner label="Loading wishlist" />;
  if (!wishlist.length) {
    return <EmptyState icon={Heart} title="Nothing saved yet" text="Press the heart on a product to keep it here." to="/shop" action="Go to the shop" />;
  }
  return <ProductGrid products={wishlist} />;
}
