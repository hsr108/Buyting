import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CircleCheck } from 'lucide-react';
import PayOnline from './PayOnline';
import formatPrice from '../../utils/formatPrice';

export default function OrderDone({ order, payment }) {
  const [isPaid, setIsPaid] = useState(false);
  const mustPay = payment && !isPaid;

  return (
    <div className="page">
      <div className="card mx-auto flex max-w-lg flex-col items-center gap-4 px-6 py-14 text-center">
        {!mustPay && <CircleCheck size={48} className="text-good" aria-hidden="true" />}
        <h1 className="text-3xl font-extrabold">{mustPay ? 'One step left' : 'Order placed'}</h1>
        {!mustPay && (
          <p className="text-ink-soft">{isPaid ? 'We received your payment.' : 'You will pay in cash when it arrives.'}</p>
        )}
        <dl className="w-full rounded-2xl bg-canvas p-4">
          <dt className="text-sm text-ink-soft">Order number</dt>
          <dd className="font-semibold break-all">{order.orderNumber}</dd>
          <dt className="mt-2 text-sm text-ink-soft">Total</dt>
          <dd className="font-semibold">{formatPrice(order.total)}</dd>
        </dl>
        {mustPay && (
          <PayOnline order={order} payment={payment} onPaid={() => setIsPaid(true)}>
            <p className="text-ink-soft">Your order is saved. Pay within 15 minutes to keep it.</p>
          </PayOnline>
        )}
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/profile?tab=orders" className="btn btn-primary">
            See your orders
          </Link>
          <Link to="/shop" className="btn btn-quiet">
            Keep shopping
          </Link>
        </div>
      </div>
    </div>
  );
}
