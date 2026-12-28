import { Link as RouterLink } from 'react-router-dom';
import { Box, LinearProgress, Link } from '@mui/material';
import Panel from '../ui/Panel';
import orderStatuses from '../../constants/orderStatuses';
import countOrders from '../../utils/countOrders';

export default function OrderPipeline({ orderStats }) {
  const total = orderStats.reduce((sum, { count }) => sum + count, 0);

  return (
    <Panel title="Where orders are now" note={`${total} orders in total`}>
      <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none', display: 'grid', gap: 1.5 }}>
        {orderStatuses.map(({ value, label, color }) => {
          const count = countOrders(orderStats, [value]);
          return (
            <li key={value}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 0.5 }}>
                <Link component={RouterLink} to={`/orders?status=${value}`} color="inherit" underline="hover" sx={{ fontWeight: 500 }}>
                  {label}
                </Link>
                <Box component="span" sx={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
                  {count}
                </Box>
              </Box>
              <LinearProgress aria-hidden="true" variant="determinate" color={color === 'default' ? 'inherit' : color} value={total ? (count / total) * 100 : 0} sx={{ height: 6, borderRadius: '999px' }} />
            </li>
          );
        })}
      </Box>
    </Panel>
  );
}
