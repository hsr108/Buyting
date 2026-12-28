import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { Button } from '@mui/material';
import ProductName from '../components/products/ProductName';
import DataTable from '../components/ui/DataTable';
import ErrorState from '../components/ui/ErrorState';
import PageHeader from '../components/ui/PageHeader';
import SearchField from '../components/ui/SearchField';
import StockChip from '../components/ui/StockChip';
import useDebounced from '../hooks/useDebounced';
import usePagedList from '../hooks/usePagedList';
import formatPrice from '../utils/formatPrice';

const columns = [
  { label: 'Product', render: (product) => <ProductName product={product} /> },
  { label: 'Category', render: (product) => product.category?.name || 'No category' },
  { label: 'Price', align: 'right', render: (product) => formatPrice(product.price) },
  { label: 'Stock', render: (product) => <StockChip stock={product.stock} /> },
];

export default function ProductsPage() {
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());
  const { data, error, loading, reload, pagination } = usePagedList('/admin/products', { search });

  return (
    <>
      <PageHeader title="Products">
        <Button component={RouterLink} to="/products/new" variant="contained" startIcon={<AddIcon />}>
          Add product
        </Button>
      </PageHeader>
      <SearchField label="Search by name or description" value={text} onChange={setText} />
      {error && <ErrorState message={error} onRetry={reload} />}
      <DataTable label="Products" columns={columns} rows={data?.products || []} loading={loading} emptyText={search ? 'No products match.' : 'Add your first product.'} pagination={pagination} />
    </>
  );
}
