import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import useApi from '../../hooks/useApi';

export default function CategoryStrip() {
  const { data } = useApi('/public/categories', { parentOnly: true });
  if (!data?.length) return null;

  return (
    <section className="space-y-5">
      <h2 className="text-3xl font-bold">Shop by category</h2>
      <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {data.map((category) => (
          <li key={category._id}>
            <Link to={`/shop?category=${category._id}`} className="card flex items-center justify-between gap-3 px-5 py-5 transition-colors hover:border-ink">
              <span>
                <span className="block font-display text-lg font-bold">{category.name}</span>
                <span className="text-sm text-ink-soft">
                  {category.productCount} {category.productCount === 1 ? 'product' : 'products'}
                </span>
              </span>
              <ArrowUpRight className="flex-none text-accent-deep" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
