import { useState } from 'react';
import Notice from '../ui/Notice';
import useAuth from '../../context/useAuth';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import formatPrice from '../../utils/formatPrice';
import openPayment from '../../utils/openPayment';

export default function PayOnline({ order, payment, onPaid }) {
  const { user } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  // Razorpay's answer. If our check fails, only the check runs again, so nobody pays twice.
  const [answer, setAnswer] = useState(null);

  const pay = async () => {
    setBusy(true);
    setError('');
    const given = answer || (await openPayment({ order, payment, user }).catch(() => undefined));
    if (given) {
      setAnswer(given);
      const body = { orderId: order._id, paymentId: given.razorpay_payment_id, signature: given.razorpay_signature };
      const result = await attempt(() => api.post('/payment/verify', body), 'We could not check your payment. Please do not pay again.');
      if (result.success) return onPaid();
      setError(result.error);
    } else {
      setError(given === null ? 'You closed the payment window. You can try again.' : 'The payment window did not open. Check your internet and try again.');
    }
    setBusy(false);
  };

  return (
    <>
      <Notice>{error}</Notice>
      <button type="button" className="btn btn-accent w-full" disabled={busy} onClick={pay}>
        {busy ? 'Please wait…' : answer ? 'Check the payment again' : `Pay ${formatPrice(order.total)}`}
      </button>
    </>
  );
}
