import { useState } from 'react';
import useBag from '../context/useBag';
import showToast from '../utils/showToast';

export default function useAddToCart() {
  const { addToCart } = useBag();
  const [adding, setAdding] = useState(false);

  const add = async (product, quantity = 1) => {
    setAdding(true);
    const result = await addToCart(product._id, quantity);
    setAdding(false);
    if (result.success) showToast(`${product.name} is in your bag.`);
    else showToast(result.error, 'bad');
  };

  return { add, adding };
}
