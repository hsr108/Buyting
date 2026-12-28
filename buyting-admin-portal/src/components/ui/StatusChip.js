import { Chip } from '@mui/material';
import orderStatuses from '../../constants/orderStatuses';

export default function StatusChip({ status }) {
  const { label, color } = orderStatuses.find(({ value }) => value === status) || { label: status };
  return <Chip size="small" variant="outlined" label={label} color={color} />;
}
