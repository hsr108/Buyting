import { SlidersHorizontal } from 'lucide-react';
import sortOptions from '../../constants/sortOptions';

export default function ShopToolbar({ total, sort, onSort, isOpen, onToggleFilters }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-ink-soft" role="status">
        {total} {total === 1 ? 'product' : 'products'}
      </p>
      <div className="flex gap-2">
        <button type="button" className="btn btn-quiet lg:hidden" aria-expanded={isOpen} onClick={onToggleFilters}>
          <SlidersHorizontal size={18} />
          Filters
        </button>
        <select aria-label="Sort products" className="field w-auto rounded-full" value={sort} onChange={(event) => onSort(event.target.value)}>
          {sortOptions.map(({ value, label }) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
