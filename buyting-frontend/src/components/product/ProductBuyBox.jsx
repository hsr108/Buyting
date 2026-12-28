import { useState } from 'react';
import { ShoppingBag } from 'lucide-react';
import WishlistButton from './WishlistButton';
import useAddToCart from '../../hooks/useAddToCart';
import Price from '../ui/Price';
import QuantityStepper from '../ui/QuantityStepper';
import Stars from '../ui/Stars';

export default function ProductBuyBox({ product }) {
  const [quantity, setQuantity] = useState(1);
  const { add, adding } = useAddToCart();
  const { stock } = product;
  const stockText = stock < 1 ? 'Sold out' : stock <= 10 ? `Only ${stock} left` : 'In stock';

  return (
    <div className="space-y-5">
      <div className="space-y-2">
        <p className="font-semibold text-accent-deep">{product.category?.name}</p>
        <h1 className="text-4xl leading-tight font-extrabold">{product.name}</h1>
        <Stars rating={product.averageRating} count={product.reviewCount} />
      </div>
      <Price product={product} className="text-3xl" />
      <p className={`font-semibold ${stock < 1 ? 'text-bad' : stock <= 10 ? 'text-warn' : 'text-good'}`}>{stockText}</p>
      <p className="max-w-prose leading-relaxed whitespace-pre-line text-ink-soft">{product.description}</p>
      {stock > 0 && (
        <div className="flex flex-wrap items-center gap-3">
          <QuantityStepper value={quantity} max={stock} onChange={setQuantity} />
          <button type="button" className="btn btn-accent flex-1 sm:flex-none sm:px-8" disabled={adding} onClick={() => add(product, quantity)}>
            <ShoppingBag size={20} />
            Add to bag
          </button>
          <WishlistButton product={product} className="border border-line bg-white" />
        </div>
      )}
    </div>
  );
}
