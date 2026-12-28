import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import OrderDetails from './OrderDetails';
import StatusChip from '../ui/StatusChip';
import formatDate from '../../utils/formatDate';
import formatPrice from '../../utils/formatPrice';

export default function OrderRow({ order, onChanged }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <article className="card">
      <button type="button" className="flex w-full flex-wrap items-center gap-x-5 gap-y-2 rounded-3xl p-5 text-left" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)}>
        <span className="min-w-0 flex-1 basis-56">
          <span className="block font-semibold break-all">{order.orderNumber}</span>
          <span className="text-sm text-ink-soft">
            {formatDate(order.createdAt)}, {order.itemCount} {order.itemCount === 1 ? 'item' : 'items'}
          </span>
        </span>
        <StatusChip status={order.status} />
        <span className="font-bold tabular-nums">{formatPrice(order.total)}</span>
        <ChevronDown className={`transition-transform ${isOpen ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {isOpen && <OrderDetails orderId={order._id} status={order.status} onChanged={onChanged} />}
    </article>
  );
}
