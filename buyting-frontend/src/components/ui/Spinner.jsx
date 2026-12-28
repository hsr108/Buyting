import { LoaderCircle } from 'lucide-react';

export default function Spinner({ label = 'Loading' }) {
  return (
    <div role="status" className="flex min-h-48 items-center justify-center gap-3 text-ink-soft">
      <LoaderCircle className="animate-spin" aria-hidden="true" />
      {label}
    </div>
  );
}
