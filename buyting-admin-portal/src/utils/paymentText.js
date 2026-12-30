const TEXTS = { pending: 'Not paid yet', completed: 'Paid', refund_due: 'Sending the money back', refunded: 'Money sent back' };

// A cancelled order that was never paid needs no money.
export default function paymentText({ status, paymentInfo }) {
  if (status === 'cancelled' && paymentInfo.status === 'pending') return 'Nothing to pay';
  return TEXTS[paymentInfo.status];
}
