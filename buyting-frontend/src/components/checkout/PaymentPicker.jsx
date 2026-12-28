import Notice from '../ui/Notice';
import paymentMethods from '../../constants/paymentMethods';

export default function PaymentPicker({ value, onChange }) {
  return (
    <section className="card space-y-4 p-6">
      <h2 className="text-xl font-bold">Payment</h2>
      <div className="grid gap-3 sm:grid-cols-3">
        {paymentMethods.map((method) => (
          <label key={method.value} className="flex cursor-pointer gap-3 rounded-2xl border-2 border-line p-4 has-checked:border-ink has-checked:bg-canvas">
            <input type="radio" name="payment" className="mt-0.5 size-5 flex-none accent-ink" checked={value === method.value} onChange={() => onChange(method.value)} />
            <span>
              <span className="block font-semibold">{method.label}</span>
              <span className="text-sm text-ink-soft">{method.note}</span>
            </span>
          </label>
        ))}
      </div>
      {value !== 'cash_on_delivery' && (
        <Notice tone="info">Your order is saved with the payment marked as pending. We never ask for card details on this page.</Notice>
      )}
    </section>
  );
}
