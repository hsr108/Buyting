import { Box } from '@mui/material';
import KpiCard from './KpiCard';
import countOrders from '../../utils/countOrders';
import formatPrice from '../../utils/formatPrice';

export default function KpiRow({ stats, orderStats, days }) {
  const toShip = countOrders(orderStats, ['confirmed', 'processing']);
  const unpaid = countOrders(orderStats, ['pending']);
  const weekValue = days.reduce((sum, { revenue }) => sum + revenue, 0);
  const weekOrders = days.reduce((sum, { orders }) => sum + orders, 0);

  return (
    <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', xl: 'repeat(4, 1fr)' } }}>
      <KpiCard label="Orders to ship" value={toShip} note="Confirmed or processing" alert={toShip > 0} to="/orders" linkText="Open orders" />
      <KpiCard label="Orders not confirmed" value={unpaid} note="Payment is pending" alert={unpaid > 0} to="/orders?status=pending" linkText="Check them" />
      <KpiCard label="Order value, last 7 days" value={formatPrice(weekValue)} note={`${weekOrders} orders`} />
      <KpiCard label="Average order" value={formatPrice(stats.revenue.averageOrderValue)} note="Without unpaid, cancelled and refunded orders" />
    </Box>
  );
}
