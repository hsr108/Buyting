import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Box, Button } from '@mui/material';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import ErrorState from '../components/ui/ErrorState';
import Loading from '../components/ui/Loading';
import PageHeader from '../components/ui/PageHeader';
import UserFacts from '../components/users/UserFacts';
import UserOrders from '../components/users/UserOrders';
import useAuth from '../context/useAuth';
import useApi from '../hooks/useApi';
import userActions from '../utils/userActions';

export default function UserPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user: me } = useAuth();
  const { data, error, loading, reload } = useApi(`/admin/users/${id}`);
  const [action, setAction] = useState(null);

  if (loading) return <Loading />;
  if (error) return <ErrorState message={error} onRetry={reload} />;
  const { user, stats, recentOrders } = data;
  // The API refuses changes to your own account, so the buttons are hidden.
  const actions = user._id === me._id ? [] : userActions(user, reload, () => navigate('/users'));

  return (
    <>
      <PageHeader title={user.name} back={{ to: '/users', label: 'Users' }}>
        {actions.map((item) => (
          <Button key={item.button} variant="outlined" color={item.color} onClick={() => setAction(item)}>
            {item.button}
          </Button>
        ))}
      </PageHeader>
      <Box sx={{ display: 'grid', gap: 2, alignItems: 'start', gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: '1fr 1fr' } }}>
        <UserFacts user={user} />
        <UserOrders orders={recentOrders} stats={stats} />
      </Box>
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </>
  );
}
