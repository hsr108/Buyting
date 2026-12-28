import ProductCard from './ProductCard';

export default function ProductGrid({ products, columns = 'sm:grid-cols-2 lg:grid-cols-4' }) {
  return (
    <ul className={`grid grid-cols-1 gap-5 ${columns}`}>
      {products.map((product) => (
        <li key={product._id} className="grid">
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
