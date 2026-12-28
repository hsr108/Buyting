import { useState } from 'react';
import productImage from '../../utils/productImage';

export default function ProductGallery({ product }) {
  const [active, setActive] = useState(productImage(product));
  const images = product.images || [];

  return (
    <div className="space-y-3">
      <div className="card aspect-square overflow-hidden">
        <img src={active} alt={product.name} className="size-full object-cover" />
      </div>
      {images.length > 1 && (
        <ul className="flex flex-wrap gap-3">
          {images.map(({ url }, index) => (
            <li key={url}>
              <button type="button" aria-label={`Show picture ${index + 1}`} aria-pressed={url === active} className={`size-20 overflow-hidden rounded-2xl border-2 ${url === active ? 'border-ink' : 'border-line'}`} onClick={() => setActive(url)}>
                <img src={url} alt="" className="size-full object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
