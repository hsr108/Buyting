import { Link as RouterLink, useSearchParams } from 'react-router-dom';
import { Link, MenuItem, TextField } from '@mui/material';
import DataTable from '../components/ui/DataTable';
import ErrorState from '../components/ui/ErrorState';
import PageHeader from '../components/ui/PageHeader';
import StatusChip from '../components/ui/StatusChip';
import orderStatuses from '../constants/orderStatuses';
import usePagedList from '../hooks/usePagedList';
import formatDate from '../utils/formatDate';
import formatPrice from '../utils/formatPrice';

const columns = [
  { label: 'Order', render: (order) => <Link component={RouterLink} to={`/orders/${order._id}`} sx={{ fontWeight: 600 }}>{order.orderNumber}</Link> },
  { label: 'Date', render: (order) => formatDate(order.createdAt) },
  { label: 'Customer', render: (order) => order.user?.name || 'Deleted user' },
  { label: 'Items', align: 'right', render: (order) => order.itemCount },
  { label: 'Total', align: 'right', render: (order) => formatPrice(order.total) },
  { label: 'Status', render: (order) => <StatusChip status={order.status} /> },
];

export default function OrdersPage() {
  const [params, setParams] = useSearchParams();
  const status = params.get('status') || '';
  const { data, error, loading, reload, pagination } = usePagedList('/admin/orders', status ? { status } : {});
  const changeStatus = ({ target }) => setParams(target.value ? { status: target.value } : {});

  return (
    <>
      <PageHeader title="Orders">
        <TextField select label="Status" value={status} onChange={changeStatus} slotProps={{ select: { displayEmpty: true }, inputLabel: { shrink: true } }} sx={{ width: 200, '& .MuiInputBase-root': { bgcolor: '#fff' } }}>
          <MenuItem value="">All orders</MenuItem>
          {orderStatuses.map(({ value, label }) => (
            <MenuItem key={value} value={value}>
              {label}
            </MenuItem>
          ))}
        </TextField>
      </PageHeader>
      {error && <ErrorState message={error} onRetry={reload} />}
      <DataTable label="Orders" columns={columns} rows={data?.orders || []} loading={loading} emptyText="There are no orders here." pagination={pagination} />
    </>
  );
}
