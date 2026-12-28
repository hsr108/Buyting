import { Link, useParams } from 'react-router-dom';
import { ChevronRight, PackageX } from 'lucide-react';
import ProductBuyBox from '../components/product/ProductBuyBox';
import ProductFacts from '../components/product/ProductFacts';
import ProductGallery from '../components/product/ProductGallery';
import RelatedProducts from '../components/product/RelatedProducts';
import ReviewSection from '../components/product/ReviewSection';
import EmptyState from '../components/ui/EmptyState';
import Spinner from '../components/ui/Spinner';
import useApi from '../hooks/useApi';

export default function ProductDetail() {
  const { id } = useParams();
  const { data: product, error, loading } = useApi(`/public/products/${id}`);

  if (loading) return <Spinner label="Loading product" />;
  if (!product) {
    return (
      <div className="page">
        <EmptyState icon={PackageX} title="We could not open this product" text={error} to="/shop" action="Back to the shop" />
      </div>
    );
  }

  return (
    <div key={product._id} className="page space-y-14">
      <div className="space-y-5">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1 text-sm text-ink-soft">
          <Link to="/shop" className="hover:underline">
            Shop
          </Link>
          <ChevronRight size={14} aria-hidden="true" />
          <span aria-current="page">{product.name}</span>
        </nav>
        <div className="grid gap-8 md:grid-cols-2 lg:gap-14">
          <ProductGallery product={product} />
          <ProductBuyBox product={product} />
        </div>
      </div>
      <ProductFacts features={product.features} specifications={product.specifications} />
      <ReviewSection productId={product._id} />
      <RelatedProducts productId={product._id} />
    </div>
  );
}
