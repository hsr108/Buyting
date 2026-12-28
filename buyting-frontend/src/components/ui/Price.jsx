import finalPrice from '../../utils/finalPrice';
import formatPrice from '../../utils/formatPrice';

export default function Price({ product, className = '' }) {
  const price = finalPrice(product);
  const isReduced = price < product.price;
  return (
    <p className={`flex flex-wrap items-baseline gap-x-2 font-bold tabular-nums ${className}`}>
      {formatPrice(price)}
      {isReduced && (
        <s className="text-sm font-medium text-ink-soft">
          <span className="sr-only">Old price </span>
          {formatPrice(product.price)}
        </s>
      )}
    </p>
  );
}
