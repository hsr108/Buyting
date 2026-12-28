import { Link } from 'react-router-dom';
import finalPrice from '../../utils/finalPrice';
import formatPrice from '../../utils/formatPrice';
import productImage from '../../utils/productImage';

const POSITIONS = ['row-span-2', '', ''];

export default function HeroShelf({ products }) {
  if (products.length < POSITIONS.length) return null;

  return (
    <ul className="grid h-80 grid-cols-2 grid-rows-2 gap-3 sm:h-96">
      {POSITIONS.map((position, index) => {
        const product = products[index];
        return (
          <li key={product._id} className={`group relative overflow-hidden rounded-3xl ${position}`}>
            <img src={productImage(product)} alt="" className="size-full object-cover transition-transform duration-500 group-hover:scale-105" />
            <Link to={`/products/${product._id}`} className="glass-dark absolute inset-x-2 bottom-2 rounded-2xl px-3 py-2 after:absolute after:-inset-x-2 after:-top-96 after:-bottom-2">
              <span className="block truncate font-semibold">{product.name}</span>
              <span className="text-sm tabular-nums">{formatPrice(finalPrice(product))}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
