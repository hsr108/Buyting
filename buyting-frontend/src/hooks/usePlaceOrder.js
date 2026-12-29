import { useRef, useState } from 'react';
import useBag from '../context/useBag';
import api from '../services/api';
import attempt from '../utils/attempt';

export default function usePlaceOrder() {
  const { fetchCart } = useBag();
  const [state, setState] = useState({ placing: false, error: '', result: null });

  const sent = useRef({});

  const placeOrder = async (shippingAddressId, paymentMethod) => {
    setState({ placing: true, error: '', result: null });
    // Trying again sends the same key, so the server knows it is the same order. A new choice is a new order.
    const choice = `${shippingAddressId} ${paymentMethod}`;
    if (sent.current.choice !== choice) sent.current = { choice, key: crypto.randomUUID() };
    const response = await attempt(
      () => api.post('/user/orders', { shippingAddressId, paymentMethod }, { headers: { 'Idempotency-Key': sent.current.key } }),
      'Could not place the order. Please try again.',
    );
    setState({ placing: false, error: response.error || '', result: response.data || null });
    // The server empties the cart when it saves the order.
    if (response.success) await fetchCart();
  };

  return { ...state, placeOrder };
}
