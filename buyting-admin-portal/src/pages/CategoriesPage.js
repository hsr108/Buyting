import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import AddIcon from '@mui/icons-material/Add';
import { Button, Link } from '@mui/material';
import DataTable from '../components/ui/DataTable';
import ErrorState from '../components/ui/ErrorState';
import PageHeader from '../components/ui/PageHeader';
import SearchField from '../components/ui/SearchField';
import useApi from '../hooks/useApi';

const columns = [
  { label: 'Name', render: (category) => <Link component={RouterLink} to={`/categories/${category._id}`} sx={{ fontWeight: 600 }}>{category.name}</Link> },
  { label: 'Parent', render: (category) => category.parentCategory?.name || 'Top level' },
  { label: 'Description', render: (category) => category.description || 'Not given' },
];

export default function CategoriesPage() {
  const [text, setText] = useState('');
  const { data, error, loading, reload } = useApi('/admin/categories');
  const query = text.trim().toLowerCase();
  const rows = (data || []).filter(({ name, description }) => `${name} ${description || ''}`.toLowerCase().includes(query));

  return (
    <>
      <PageHeader title="Categories">
        <Button component={RouterLink} to="/categories/new" variant="contained" startIcon={<AddIcon />}>
          Add category
        </Button>
      </PageHeader>
      <SearchField label="Search categories" value={text} onChange={setText} />
      {error && <ErrorState message={error} onRetry={reload} />}
      <DataTable label="Categories" columns={columns} rows={rows} loading={loading} emptyText={query ? 'No categories match.' : 'Add your first category.'} />
    </>
  );
}
