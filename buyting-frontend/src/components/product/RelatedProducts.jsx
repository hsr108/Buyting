import ProductGrid from './ProductGrid';
import useApi from '../../hooks/useApi';

export default function RelatedProducts({ productId }) {
  const { data } = useApi(`/public/products/${productId}/related`, { limit: 4 });
  if (!data?.length) return null;

  return (
    <section className="space-y-5">
      <h2 className="text-2xl font-bold">You may also like</h2>
      <ProductGrid products={data} />
    </section>
  );
}
