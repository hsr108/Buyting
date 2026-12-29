import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import useBag from '../../context/useBag';
import QuantityStepper from '../ui/QuantityStepper';
import askToConfirm from '../../utils/askToConfirm';
import finalPrice from '../../utils/finalPrice';
import formatPrice from '../../utils/formatPrice';
import productImage from '../../utils/productImage';
import showToast from '../../utils/showToast';

export default function CartItem({ item }) {
  const { updateCartQty, removeFromCart } = useBag();
  const [saving, setSaving] = useState(false);
  const { product, quantity } = item;
  const price = finalPrice(product);

  const run = async (action) => {
    setSaving(true);
    const result = await action();
    setSaving(false);
    if (!result.success) showToast(result.error, 'bad');
  };

  const remove = async () => {
    const isSure = await askToConfirm({
      title: 'Remove from your bag?',
      text: `${product.name} will be taken out of your bag.`,
      button: 'Remove',
    });
    if (isSure) run(() => removeFromCart(product._id));
  };

  return (
    <li className="flex gap-4 py-5">
      <img src={productImage(product)} alt="" className="size-24 flex-none rounded-2xl bg-canvas object-cover" />
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <Link to={`/products/${product._id}`} className="font-display text-lg leading-snug font-bold hover:underline">
            {product.name}
          </Link>
          <p className="font-bold tabular-nums">{formatPrice(price * quantity)}</p>
        </div>
        <p className="text-sm text-ink-soft">{formatPrice(price)} each</p>
        {product.stock < quantity && <p className="text-sm font-semibold text-bad">Only {product.stock} left. Lower the quantity to order.</p>}
        <div className="flex items-center justify-between gap-3">
          <QuantityStepper value={quantity} max={product.stock} disabled={saving} onChange={(next) => run(() => updateCartQty(product._id, next))} />
          <button type="button" className="icon-btn text-bad hover:bg-bad/5" aria-label={`Remove ${product.name}`} disabled={saving} onClick={remove}>
            <Trash2 size={19} />
          </button>
        </div>
      </div>
    </li>
  );
}
