import { useState } from 'react';
import useBag from '../context/useBag';
import api from '../services/api';
import attempt from '../utils/attempt';

export default function usePlaceOrder() {
  const { fetchCart } = useBag();
  const [state, setState] = useState({ placing: false, error: '', result: null });

  const placeOrder = async (shippingAddressId, paymentMethod) => {
    setState({ placing: true, error: '', result: null });
    const response = await attempt(
      () => api.post('/user/orders', { shippingAddressId, paymentMethod }),
      'Could not place the order. Please try again.',
    );
    setState({ placing: false, error: response.error || '', result: response.data || null });
    // The server empties the cart when it saves the order.
    if (response.success) await fetchCart();
  };

  return { ...state, placeOrder };
}
