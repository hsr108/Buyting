import formatPrice from '../../utils/formatPrice';

// The API adds no tax and no delivery fee today, so the total is the price of the items.
export default function OrderSummary({ summary, children }) {
  return (
    <aside aria-label="Order summary" className="card space-y-4 p-6 lg:sticky lg:top-24">
      <h2 className="text-xl font-bold">Summary</h2>
      <dl className="space-y-2">
        <div className="flex justify-between">
          <dt className="text-ink-soft">Items ({summary.totalItems})</dt>
          <dd className="tabular-nums">{formatPrice(summary.totalPrice)}</dd>
        </div>
        <div className="flex justify-between">
          <dt className="text-ink-soft">Delivery</dt>
          <dd>Free</dd>
        </div>
        <div className="flex justify-between border-t border-line pt-3 text-lg font-bold">
          <dt>Total</dt>
          <dd className="tabular-nums">{formatPrice(summary.totalPrice)}</dd>
        </div>
      </dl>
      {children}
    </aside>
  );
}
