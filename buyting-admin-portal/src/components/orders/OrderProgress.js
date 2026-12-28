import { useState } from 'react';
import { Alert, MenuItem, Step, StepLabel, Stepper, TextField } from '@mui/material';
import Panel from '../ui/Panel';
import orderStatuses from '../../constants/orderStatuses';
import api from '../../services/api';
import attempt from '../../utils/attempt';
import showToast from '../../utils/showToast';

const STEPS = orderStatuses.slice(0, 5);

export default function OrderProgress({ order, onChanged }) {
  const [saving, setSaving] = useState(false);
  const step = STEPS.findIndex(({ value }) => value === order.status);

  const changeStatus = async ({ target }) => {
    setSaving(true);
    const result = await attempt(() => api.patch(`/admin/orders/${order._id}/status`, { status: target.value }));
    setSaving(false);
    showToast(result.success ? 'The order status is changed.' : result.error, result.success ? 'good' : 'bad');
    if (result.success) onChanged();
  };

  const picker = (
    <TextField select label="Status" value={order.status} disabled={saving} onChange={changeStatus} sx={{ width: 180, flex: 'none' }}>
      {orderStatuses.map(({ value, label, readOnly }) => (
        <MenuItem key={value} value={value} disabled={readOnly}>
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
    </Panel>
  );
}
