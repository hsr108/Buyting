import { useState } from 'react';
import { Alert, MenuItem, Step, StepLabel, Stepper, TextField } from '@mui/material';
import ConfirmDialog from '../ui/ConfirmDialog';
import Panel from '../ui/Panel';
import orderStatuses from '../../constants/orderStatuses';
import api from '../../services/api';
import formatPrice from '../../utils/formatPrice';

const STEPS = orderStatuses.slice(0, 5);

export default function OrderProgress({ order, onChanged }) {
  const [action, setAction] = useState(null);
  const step = STEPS.findIndex(({ value }) => value === order.status);

  const askToChange = ({ target }) => {
    const sendsMoneyBack = order.paymentInfo.paymentId && ['cancelled', 'refunded'].includes(target.value);
    setAction({
      title: `Change this order to ${target.value}?`,
      text: `You cannot go back to the old status.${sendsMoneyBack ? ` The customer gets ${formatPrice(order.total)} back.` : ''}`,
      button: 'Change status',
      color: target.value === 'cancelled' ? 'error' : 'primary',
      request: () => api.patch(`/admin/orders/${order._id}/status`, { status: target.value }),
      onDone: onChanged,
    });
  };

  // The API says which statuses can come next.
  const picker = (
    <TextField select label="Status" value={order.status} onChange={askToChange} sx={{ width: 180, flex: 'none' }}>
      {orderStatuses.map(({ value, label }) => (
        <MenuItem key={value} value={value} disabled={!order.nextStatuses.includes(value)}>
          {label}
        </MenuItem>
      ))}
    </TextField>
  );

  return (
    <Panel title="Progress" action={picker}>
      {step < 0 ? (
        <Alert severity="warning">This order is {order.status}.</Alert>
      ) : (
        <Stepper activeStep={order.status === 'delivered' ? STEPS.length : step} alternativeLabel sx={{ overflowX: 'auto' }}>
          {STEPS.map(({ value, label }) => (
            <Step key={value}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>
      )}
      <ConfirmDialog action={action} onClose={() => setAction(null)} />
    </Panel>
  );
}