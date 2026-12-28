import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ page, pages, onChange }) {
  if (pages <= 1) return null;

  const go = (next) => {
    onChange(next);
    window.scrollTo({ top: 0 });
  };

  return (
    <nav aria-label="Pages" className="flex items-center justify-center gap-4">
      <button type="button" className="btn btn-quiet" disabled={page <= 1} onClick={() => go(page - 1)}>
        <ChevronLeft size={18} />
        Previous
      </button>
      <p className="font-semibold tabular-nums">
        {page} of {pages}
      </p>
      <button type="button" className="btn btn-quiet" disabled={page >= pages} onClick={() => go(page + 1)}>
        Next
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}
