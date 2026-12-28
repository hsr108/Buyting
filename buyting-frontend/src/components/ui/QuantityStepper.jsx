import { Minus, Plus } from 'lucide-react';

export default function QuantityStepper({ value, max, onChange, disabled = false }) {
  return (
    <div role="group" aria-label="Quantity" className="flex w-fit items-center rounded-full border border-line bg-white">
      <button type="button" className="icon-btn disabled:opacity-40" aria-label="One less" disabled={disabled || value <= 1} onClick={() => onChange(value - 1)}>
        <Minus size={18} />
      </button>
      <output className="min-w-8 text-center font-semibold tabular-nums">{value}</output>
      <button type="button" className="icon-btn disabled:opacity-40" aria-label="One more" disabled={disabled || value >= max} onClick={() => onChange(value + 1)}>
        <Plus size={18} />
      </button>
    </div>
  );
}
