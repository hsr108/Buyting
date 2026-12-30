import PayOnline from '../checkout/PayOnline';
import Notice from '../ui/Notice';
import formatPrice from '../../utils/formatPrice';

// Only for online payments. A cancelled cash order needs no words about money.
export default function PaymentNote({ order, onPaid }) {
  if (order.paymentMethod !== 'online') return null;
  const total = formatPrice(order.total);

  if (order.payment) {
    return (
      <div className="space-y-3">
        <PayOnline order={order} payment={order.payment} onPaid={onPaid}>
          <Notice tone="info">Not paid yet. We cancel the order if it is not paid within 15 minutes.</Notice>
        </PayOnline>
      </div>
    );
  }
  if (order.paymentStatus === 'refund_due') return <Notice tone="info">We are sending {total} back to you.</Notice>;
  if (order.paymentStatus === 'refunded') {
    return <Notice tone="good">We sent {total} back. It can take 5 to 7 working days to reach your account.</Notice>;
  }
  return null;
}
