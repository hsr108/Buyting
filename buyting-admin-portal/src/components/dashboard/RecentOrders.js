import { Link as RouterLink } from 'react-router-dom';
import { Box, Link, Typography } from '@mui/material';
import Panel from '../ui/Panel';
import StatusChip from '../ui/StatusChip';
import formatDate from '../../utils/formatDate';
import formatPrice from '../../utils/formatPrice';

export default function RecentOrders({ orders }) {
  return (
    <Panel title="Latest orders">
      {orders.length === 0 && <Typography color="text.secondary">There are no orders yet.</Typography>}
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
        {orders.map((order) => (
          <Box component="li" key={order._id} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ flex: '1 1 160px', minWidth: 0 }}>
              <Link component={RouterLink} to={`/orders/${order._id}`} color="inherit" underline="hover" sx={{ fontWeight: 500 }}>
                {order.user?.name || 'Deleted user'}
              </Link>
              <Typography variant="body2" color="text.secondary">
                {formatDate(order.createdAt)}
              </Typography>
            </Box>
            <StatusChip status={order.status} />
            <Typography sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{formatPrice(order.total)}</Typography>
          </Box>
        ))}
      </Box>
    </Panel>
  );
}
