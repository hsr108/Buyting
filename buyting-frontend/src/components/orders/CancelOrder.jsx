import { useState } from 'react';
import api from '../../services/api';
import askToConfirm from '../../utils/askToConfirm';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';
import Field from '../ui/Field';
import Notice from '../ui/Notice';

export default function CancelOrder({ orderId, onCancelled }) {
  const [isOpen, setIsOpen] = useState(false);
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');

  const submit = async (event) => {
    event.preventDefault();
    const isSure = await askToConfirm({
      title: 'Cancel this order?',
      text: 'This cannot be undone. To get these products, you would have to order again.',
      button: 'Yes, cancel it',
    });
    if (!isSure) return;
    const result = await attempt(() => api.patch(`/user/orders/${orderId}/cancel`, { reason }));
    if (!result.success) {
      setError(result.error);
      return;
    }
    showToast('Your order is cancelled.');
    onCancelled();
  };

  if (!isOpen) {
    return (
      <button type="button" className="btn btn-quiet text-bad" onClick={() => setIsOpen(true)}>
        Cancel this order
      </button>
    );
  }

  return (
    <form className="space-y-3 rounded-2xl bg-canvas p-4" onSubmit={submit}>
      <Field label="Why do you want to cancel?" required value={reason} onChange={(event) => setReason(event.target.value)} />
      <Notice>{error}</Notice>
      <div className="flex flex-wrap gap-3">
        <button type="submit" className="btn bg-bad text-white">
          Cancel order
        </button>
        <button type="button" className="btn btn-quiet" onClick={() => setIsOpen(false)}>
          Keep order
        </button>
      </div>
    </form>
  );
}
