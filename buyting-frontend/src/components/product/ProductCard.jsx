import { Link } from 'react-router-dom';
import { ShoppingBag } from 'lucide-react';
import WishlistButton from './WishlistButton';
import useAddToCart from '../../hooks/useAddToCart';
import Price from '../ui/Price';
import Stars from '../ui/Stars';
import productImage from '../../utils/productImage';

export default function ProductCard({ product }) {
  const { add, adding } = useAddToCart();
  const isSoldOut = product.stock < 1;

  return (
    <article className="card group relative flex flex-col overflow-hidden transition-shadow hover:shadow-lg">
      <div className="relative aspect-square overflow-hidden bg-canvas">
        <img
          src={productImage(product)}
          alt=""
          loading="lazy"
          className={`size-full object-cover transition-transform duration-500 group-hover:scale-105 ${isSoldOut ? 'opacity-50' : ''}`}
        />
        <WishlistButton product={product} className="glass absolute top-3 right-3 z-10" />
        {isSoldOut && <p className="glass-dark absolute bottom-3 left-3 rounded-full px-3 py-1 text-sm font-semibold">Sold out</p>}
      </div>
      <div className="flex flex-1 flex-col gap-1.5 p-4">
        <p className="text-sm text-ink-soft">{product.category?.name}</p>
        <h3 className="line-clamp-2 text-lg leading-snug font-bold">
          <Link to={`/products/${product._id}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        <Stars rating={product.averageRating} count={product.reviewCount} />
        <div className="mt-auto flex items-end justify-between gap-2 pt-2">
          <Price product={product} className="text-lg" />
          <button type="button" className="icon-btn relative z-10 bg-ink text-white disabled:opacity-40" disabled={isSoldOut || adding} aria-label={`Add ${product.name} to bag`} onClick={() => add(product)}>
            <ShoppingBag size={19} />
          </button>
        </div>
      </div>
    </article>
  );
}
