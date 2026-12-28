import { Typography } from '@mui/material';
import DetailList from '../ui/DetailList';
import Panel from '../ui/Panel';
import formatDate from '../../utils/formatDate';

export default function UserFacts({ user }) {
  return (
    <Panel title="Details">
      <DetailList
        rows={[
          ['Email', user.email],
          ['Email checked', user.emailVerified ? 'Yes' : 'No'],
          ['Phone', user.phone],
          ['Role', user.role === 'admin' ? 'Admin' : 'Customer'],
          ['Account', user.isActive === false ? 'Blocked' : 'Active'],
          ['Joined', formatDate(user.createdAt)],
        ]}
      />
      <Typography variant="h3" component="h3" sx={{ mt: 3, mb: 1 }}>
        Addresses
      </Typography>
      {user.addresses.length === 0 && <Typography color="text.secondary">No saved addresses.</Typography>}
      {user.addresses.map((address) => (
        <Typography key={address._id}>
          {address.label}: {address.street}, {address.city}, {address.state} {address.postalCode}
        </Typography>
      ))}
    </Panel>
  );
}
