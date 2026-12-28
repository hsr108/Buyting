import RefreshIcon from '@mui/icons-material/Refresh';
import { Box, Button } from '@mui/material';
import KpiRow from '../components/dashboard/KpiRow';
import LowStock from '../components/dashboard/LowStock';
import OrderPipeline from '../components/dashboard/OrderPipeline';
import RecentOrders from '../components/dashboard/RecentOrders';
import SalesChart from '../components/dashboard/SalesChart';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import PageHeader from '../components/ui/PageHeader';
import useApi from '../hooks/useApi';
import fillLastSevenDays from '../utils/fillLastSevenDays';

export default function DashboardPage() {
  const requests = [
    useApi('/admin/dashboard/stats'),
    useApi('/admin/dashboard/orders-stats'),
    useApi('/admin/dashboard/revenue-chart'),
  ];
  const [stats, orderStats, revenue] = requests.map(({ data }) => data);
  const error = requests.find((request) => request.error)?.error;
  const reload = () => requests.forEach((request) => request.reload());

  if (error) return <ErrorState message={error} onRetry={reload} />;
  if (!stats || !orderStats || !revenue) return <Loading />;
  const days = fillLastSevenDays(revenue);

  return (
    <>
      <PageHeader title="Dashboard">
        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={reload}>
          Refresh
        </Button>
      </PageHeader>
      <Box sx={{ display: 'grid', gap: 2 }}>
        <KpiRow stats={stats} orderStats={orderStats} days={days} />
        <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 1.7fr) minmax(0, 1fr)' } }}>
          <SalesChart days={days} />
          <OrderPipeline orderStats={orderStats} />
          <RecentOrders orders={stats.recentActivity.recentOrders} />
          <LowStock products={stats.recentActivity.lowStockProducts} />
        </Box>
      </Box>
    </>
  );
}
