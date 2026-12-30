import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { Box, useTheme } from '@mui/material';
import ChartTooltip from './ChartTooltip';
import Panel from '../ui/Panel';
import formatDay from '../../utils/formatDay';

const compact = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', notation: 'compact' });

export default function SalesChart({ days }) {
  const { palette } = useTheme();
  const tick = { fill: palette.text.secondary, fontSize: 13 };
  const summary = days.map(({ date, revenue }) => `${formatDay(date)}: ${compact.format(revenue)}`).join(', ');

  return (
    <Panel title="Order value per day" note="Last 7 days, in rupees. Unpaid, cancelled and refunded orders are left out.">
      <Box role="img" aria-label={summary} sx={{ height: 280 }}>
        <ResponsiveContainer>
          <BarChart data={days} margin={{ top: 8, right: 0, left: 0, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={palette.divider} />
            <XAxis dataKey="date" tickFormatter={formatDay} tick={tick} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(value) => compact.format(value)} tick={tick} tickLine={false} axisLine={false} width={64} />
            <Tooltip content={<ChartTooltip />} cursor={{ fill: palette.divider, opacity: 0.4 }} />
            <Bar dataKey="revenue" fill={palette.primary.main} radius={[8, 8, 0, 0]} maxBarSize={48} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </Box>
    </Panel>
  );
}
