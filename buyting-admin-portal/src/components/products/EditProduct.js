import ProductForm from './ProductForm';
import ErrorState from '../ui/ErrorState';
import Loading from '../ui/Loading';
import useApi from '../../hooks/useApi';

export default function EditProduct({ id, categories, onSaved }) {
  const { data, error, loading, reload } = useApi(`/admin/products/${id}`);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  return <ProductForm product={data} categories={categories} onSaved={onSaved} />;
}
