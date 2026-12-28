import { Paper, Typography } from '@mui/material';
import formatDay from '../../utils/formatDay';
import formatPrice from '../../utils/formatPrice';

export default function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const { date, revenue, orders } = payload[0].payload;

  return (
    <Paper variant="outlined" sx={{ px: 2, py: 1 }}>
      <Typography variant="body2" color="text.secondary">
        {formatDay(date)}
      </Typography>
      <Typography sx={{ fontWeight: 700 }}>{formatPrice(revenue)}</Typography>
      <Typography variant="body2">{orders} orders</Typography>
    </Paper>
  );
}
