import { Link as RouterLink } from 'react-router-dom';
import { Link, Stack } from '@mui/material';
import DetailList from '../ui/DetailList';
import Panel from '../ui/Panel';
import paymentText from '../../utils/paymentText';

export default function OrderFacts({ order }) {
  const { user, shippingAddress: address, paymentInfo: payment } = order;
  const customer = user && (
    <Link component={RouterLink} to={`/users/${user._id}`}>
      {user.name}
    </Link>
  );

  return (
    <Stack spacing={2}>
      <Panel title="Customer">
        <DetailList rows={[['Name', customer || 'Deleted user'], ['Email', user?.email], ['Phone', address.phone]]} />
      </Panel>
      <Panel title="Delivery address">
        {address.fullName}
        <br />
        {address.addressLine1}
        <br />
        {address.city}, {address.state} {address.postalCode}
        <br />
        {address.country}
      </Panel>
      <Panel title="Payment">
        <DetailList
          rows={[
            ['Method', payment.method.replaceAll('_', ' ')],
            ['Status', paymentText(order)],
            ['Reference', payment.paymentId],
          ]}
        />
      </Panel>
    </Stack>
  );
}
