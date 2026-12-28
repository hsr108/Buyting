import { useState } from 'react';
import { SearchX } from 'lucide-react';
import ProductGrid from '../components/product/ProductGrid';
import FilterPanel from '../components/shop/FilterPanel';
import Pagination from '../components/shop/Pagination';
import ShopToolbar from '../components/shop/ShopToolbar';
import EmptyState from '../components/ui/EmptyState';
import Notice from '../components/ui/Notice';
import Spinner from '../components/ui/Spinner';
import useApi from '../hooks/useApi';
import useShopFilters from '../hooks/useShopFilters';
import buildProductQuery from '../utils/buildProductQuery';

export default function Shop() {
  const { filters, setFilters, clearFilters } = useShopFilters();
  const { data, error, loading } = useApi('/public/products', buildProductQuery(filters));
  const [isOpen, setIsOpen] = useState(false);
  const products = data?.products || [];
  const isEmpty = !loading && !error && products.length === 0;

  return (
    <div className="page space-y-6">
      <h1 className="text-4xl font-extrabold">{filters.q ? `Results for “${filters.q}”` : 'All products'}</h1>
      <div className="grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
        <aside aria-label="Filters" className={`${isOpen ? 'block' : 'hidden'} lg:sticky lg:top-24 lg:block`}>
          <FilterPanel filters={filters} setFilters={setFilters} clearFilters={clearFilters} />
        </aside>
        <div className="space-y-6">
          <ShopToolbar
            total={data?.pagination?.total || 0}
            sort={filters.sort}
            onSort={(sort) => setFilters({ sort })}
            isOpen={isOpen}
            onToggleFilters={() => setIsOpen(!isOpen)}
          />
          <Notice>{error}</Notice>
          {loading && !data && <Spinner label="Loading products" />}
          {isEmpty && <EmptyState icon={SearchX} title="No products match" text="Try a different word or clear the filters." />}
          <div className={loading ? 'opacity-60 transition-opacity' : ''}>
            <ProductGrid products={products} columns="sm:grid-cols-2 xl:grid-cols-3" />
          </div>
          <Pagination page={filters.page} pages={data?.pagination?.pages || 1} onChange={(page) => setFilters({ page })} />
        </div>
      </div>
    </div>
  );
}
