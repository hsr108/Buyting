import CategoryFilter from './CategoryFilter';
import PriceFilter from './PriceFilter';

export default function FilterPanel({ filters, setFilters, clearFilters }) {
  const { category, minPrice, maxPrice, inStock } = filters;
  const hasFilters = Boolean(category || minPrice || maxPrice || inStock || filters.q);

  return (
    <div className="card space-y-7 p-5">
      <CategoryFilter value={category} onChange={(value) => setFilters({ category: value })} />
      <PriceFilter key={`${minPrice}-${maxPrice}`} minPrice={minPrice} maxPrice={maxPrice} onApply={setFilters} />
      <label className="flex min-h-11 cursor-pointer items-center gap-3 font-medium">
        <input type="checkbox" className="size-5 accent-ink" checked={inStock} onChange={(event) => setFilters({ inStock: event.target.checked })} />
        In stock only
      </label>
      {hasFilters && (
        <button type="button" className="btn btn-quiet w-full" onClick={clearFilters}>
          Clear all filters
        </button>
      )}
    </div>
  );
}
