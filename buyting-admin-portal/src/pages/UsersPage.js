import { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { Chip, Link } from '@mui/material';
import DataTable from '../components/ui/DataTable';
import ErrorState from '../components/ui/ErrorState';
import PageHeader from '../components/ui/PageHeader';
import SearchField from '../components/ui/SearchField';
import useDebounced from '../hooks/useDebounced';
import usePagedList from '../hooks/usePagedList';
import formatDate from '../utils/formatDate';

const columns = [
  { label: 'Name', render: (user) => <Link component={RouterLink} to={`/users/${user._id}`} sx={{ fontWeight: 600 }}>{user.name}</Link> },
  { label: 'Email', render: (user) => user.email },
  { label: 'Phone', render: (user) => user.phone || 'Not given' },
  { label: 'Joined', render: (user) => formatDate(user.createdAt) },
  { label: 'Role', render: (user) => <Chip size="small" label={user.role === 'admin' ? 'Admin' : 'Customer'} color={user.role === 'admin' ? 'primary' : 'default'} /> },
  { label: 'Account', render: (user) => <Chip size="small" variant="outlined" label={user.isActive === false ? 'Blocked' : 'Active'} color={user.isActive === false ? 'error' : 'success'} /> },
];

export default function UsersPage() {
  const [text, setText] = useState('');
  const search = useDebounced(text.trim());
  const { data, error, loading, reload, pagination } = usePagedList('/admin/users', { search });

  return (
    <>
      <PageHeader title="Users" />
      <SearchField label="Search by name or email" value={text} onChange={setText} />
      {error && <ErrorState message={error} onRetry={reload} />}
      <DataTable label="Users" columns={columns} rows={data?.users || []} loading={loading} emptyText="No users match." pagination={pagination} />
    </>
  );
}
