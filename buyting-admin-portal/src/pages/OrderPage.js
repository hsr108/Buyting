import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button, Stack } from '@mui/material';
import OrderFacts from '../components/orders/OrderFacts';
import OrderItems from '../components/orders/OrderItems';
import OrderProgress from '../components/orders/OrderProgress';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import PageHeader from '../components/ui/PageHeader';
import useApi from '../hooks/useApi';
import api from '../services/api';

const CAN_DELETE = ['pending', 'cancelled', 'refunded'];

export default function OrderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: order, error, loading, reload } = useApi(`/admin/orders/${id}`);
  const [action, setAction] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;

  const askToDelete = () =>
    setAction({
      title: 'Delete this order?',
      text: `Order ${order.orderNumber} will be gone for good.`,
      button: 'Delete order',
      request: () => api.delete(`/admin/orders/${id}`),
      onDone: () => navigate('/orders'),
    });

  return (
    <>
      <PageHeader title={order.orderNumber} back={{ to: '/orders', label: 'Orders' }}>
        {CAN_DELETE.includes(order.status) && (
          <Button color="error" variant="outlined" onClick={askToDelete}>
            Delete order
          </Button>
        )}
      </PageHeader>
      <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.7fr) minmax(0, 1fr)' } }}>
        <Stack spacing={2}>
          <OrderProgress order={order} onChanged={reload} />
          <OrderItems order={order} />
        </Stack>
        <OrderFacts order={order} />
      </Box>
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </>
  );
}
