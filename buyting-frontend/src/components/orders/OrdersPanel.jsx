import { useState } from 'react';
import { Package } from 'lucide-react';
import OrderRow from './OrderRow';
import Pagination from '../shop/Pagination';
import EmptyState from '../ui/EmptyState';
import Notice from '../ui/Notice';
import Spinner from '../ui/Spinner';
import useApi from '../../hooks/useApi';

export default function OrdersPanel() {
  const [page, setPage] = useState(1);
  const { data, error, loading, reload } = useApi('/user/orders', { page, limit: 10 });

  if (loading && !data) return <Spinner label="Loading orders" />;
  if (error) return <Notice>{error}</Notice>;
  if (!data.orders.length) {
    return <EmptyState icon={Package} title="No orders yet" text="Your orders will be listed here." to="/shop" action="Go to the shop" />;
  }

  return (
    <div className="space-y-4">
      {data.orders.map((order) => (
        <OrderRow key={order._id} order={order} onChanged={reload} />
      ))}
      <Pagination page={page} pages={data.pagination.pages} onChange={setPage} />
    </div>
  );
}
