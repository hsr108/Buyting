import { Link } from 'react-router-dom';
import CategoryStrip from '../components/home/CategoryStrip';
import Hero from '../components/home/Hero';
import ProductGrid from '../components/product/ProductGrid';
import Notice from '../components/ui/Notice';
import Spinner from '../components/ui/Spinner';
import useApi from '../hooks/useApi';

export default function Home() {
  const { data, error, loading } = useApi('/public/products/featured', { limit: 8 });
  const products = data || [];

  return (
    <div className="page space-y-14">
      <Hero products={products} />
      <CategoryStrip />
      <section className="space-y-5">
        <div className="flex items-baseline justify-between gap-4">
          <h2 className="text-3xl font-bold">Popular now</h2>
          <Link to="/shop" className="link">
            See all products
          </Link>
        </div>
        {loading && <Spinner label="Loading products" />}
        <Notice>{error}</Notice>
        {!loading && !error && products.length === 0 && <p className="text-ink-soft">There are no popular products yet.</p>}
        <ProductGrid products={products} />
      </section>
    </div>
  );
}
