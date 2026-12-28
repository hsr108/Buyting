import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Typography } from '@mui/material';
import Panel from '../ui/Panel';
import StatusChip from '../ui/StatusChip';
import formatDate from '../../utils/formatDate';
import formatPrice from '../../utils/formatPrice';

export default function UserOrders({ orders, stats }) {
  const note = `${stats.orderCount} orders, ${formatPrice(stats.totalSpent)} in total`;

  return (
    <Panel title="Latest orders" note={note}>
      {orders.map((order) => (
        <Box key={order._id} sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
          <Link component={RouterLink} to={`/orders/${order._id}`} sx={{ flex: 1, fontWeight: 500 }}>
            {formatDate(order.createdAt)}
          </Link>
          <StatusChip status={order.status} />
          <Typography sx={{ fontWeight: 700 }}>{formatPrice(order.total)}</Typography>
        </Box>
      ))}
    </Panel>
  );
}
