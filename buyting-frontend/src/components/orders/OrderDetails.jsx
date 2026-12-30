import CancelOrder from './CancelOrder';
import OrderTimeline from './OrderTimeline';
import PaymentNote from './PaymentNote';
import Notice from '../ui/Notice';
import Spinner from '../ui/Spinner';
import useApi from '../../hooks/useApi';
import formatPrice from '../../utils/formatPrice';
import productImage from '../../utils/productImage';

export default function OrderDetails({ orderId, status, onChanged }) {
  // The status is in the parameters so that a cancelled order is loaded again.
  const { data: order, error, loading } = useApi(`/user/orders/${orderId}`, { status });

  if (loading) return <Spinner label="Loading order" />;
  if (error) return <Notice>{error}</Notice>;
  const { shippingAddress: address } = order;

  return (
    <div className="space-y-6 border-t border-line p-5">
      <ul className="space-y-3">
        {order.items.map(({ product, quantity, price }, index) => (
          <li key={product?._id || index} className="flex items-center gap-3">
            <img src={productImage(product)} alt="" className="size-14 rounded-xl bg-canvas object-cover" />
            <span className="min-w-0 flex-1">
              <span className="block font-medium">{product?.name || 'Product no longer sold'}</span>
              <span className="text-sm text-ink-soft">
                {quantity} × {formatPrice(price)}
              </span>
            </span>
            <span className="font-semibold tabular-nums">{formatPrice(price * quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-6 sm:grid-cols-2">
        <div>
          <h3 className="mb-2 font-bold">Delivery address</h3>
          <p className="text-ink-soft">
            {address.fullName}
            <br />
            {address.addressLine1}, {address.city}, {address.state} {address.postalCode}
          </p>
        </div>
        <OrderTimeline steps={order.timeline} />
      </div>
      <PaymentNote order={order} onPaid={onChanged} />
      {order.canBeCancelled && <CancelOrder orderId={orderId} onCancelled={onChanged} />}
    </div>
  );
}
