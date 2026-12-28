import { useSearchParams } from 'react-router-dom';

// The page address is the only place where filters live, so Back and shared links work.
export default function useShopFilters() {
  const [params, setParams] = useSearchParams();

  const filters = {
    q: params.get('q') || '',
    category: params.get('category') || '',
    minPrice: params.get('minPrice') || '',
    maxPrice: params.get('maxPrice') || '',
    inStock: params.get('inStock') === 'true',
    sort: params.get('sort') || 'newest',
    page: Number(params.get('page')) || 1,
  };

  const setFilters = (changes) => {
    const next = new URLSearchParams(params);
    if (!('page' in changes)) next.delete('page');
    Object.entries(changes).forEach(([name, value]) => {
      if (value) next.set(name, value);
      else next.delete(name);
    });
    setParams(next);
  };

  return { filters, setFilters, clearFilters: () => setParams({}) };
}
